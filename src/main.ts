import type { Automaton } from "./automata";
import { EPSILON, runNFA, traceNFA } from "./nfa";
import { nfaToDfa } from "./subset";
import { minimizeDFA } from "./minimize";
import { isDeterministic } from "./analysis";
import { examples } from "./examples";
import { automatonToSvg } from "./draw";

// Small helper: find an element by its id
function el<T extends HTMLElement>(id: string): T {
  return document.getElementById(id) as T;
}

const select = el<HTMLSelectElement>("example");
const input = el<HTMLInputElement>("input");
const result = el<HTMLSpanElement>("result");
const title = el<HTMLParagraphElement>("title");
const table = el<HTMLTableElement>("table");
const diagram = el<HTMLDivElement>("diagram");
const tape = el<HTMLDivElement>("tape");

// The machine currently shown, and its label
let current: Automaton;
let label = "";
let steps: Set<string>[] = [];
let pos = 0;
let runInput = "";

// Forget any step-by-step run in progress
function clearRun() {
  steps = [];
  pos = 0;
  runInput = "";
  tape.innerHTML = "";
  diagram.innerHTML = automatonToSvg(current);
}

// Draw the current step of the run
function showStep() {
  const active = steps[pos]!;
  const finished = pos === runInput.length;
  const accepted = finished && current.accepting.some((s) => active.has(s));

  diagram.innerHTML = automatonToSvg(current, 600, 400, {
    active,
    verdict: finished ? (accepted ? "accept" : "reject") : undefined,
  });

  tape.innerHTML = [...runInput]
    .map((c, i) => `<span class="${i < pos ? "done" : ""}">${c}</span>`)
    .join("");

  if (finished) {
    result.textContent = accepted ? "Accepted ✓" : "Rejected ✗";
    result.className = accepted ? "ok" : "no";
  } else {
    result.textContent = "";
  }
}

function render() {
  clearRun();
  title.textContent = `${label}: ${current.states.length} states`;

  const symbols = [...current.alphabet];
  if (current.transitions.some((t) => t.on === EPSILON)) symbols.push(EPSILON);

  const head =
    "<tr><th>State</th>" + symbols.map((s) => `<th>${s}</th>`).join("") + "</tr>";

  const rows = current.states
    .map((state) => {
      // → marks the start state, * marks accepting states
      const marker =
        (state === current.start ? "→ " : "") +
        (current.accepting.includes(state) ? "* " : "");
      const cells = symbols
        .map((sym) => {
          const targets = current.transitions
            .filter((t) => t.from === state && t.on === sym)
            .map((t) => t.to);
          return `<td>${targets.length > 0 ? targets.join(", ") : "–"}</td>`;
        })
        .join("");
      return `<tr><td>${marker}${state}</td>${cells}</tr>`;
    })
    .join("");

  table.innerHTML = head + rows;
  result.textContent = "";
}

function loadExample() {
  const chosen = examples[Number(select.value)];
  if (!chosen) return;
  current = chosen.machine;
  label = chosen.name;
  render();
}

// Fill the dropdown
examples.forEach((ex, i) => {
  const option = document.createElement("option");
  option.value = String(i);
  option.textContent = ex.name;
  select.appendChild(option);
});

select.addEventListener("change", loadExample);
el("reset").addEventListener("click", loadExample);

el("run").addEventListener("click", () => {
  // runNFA also works on a DFA, because a DFA is just an NFA with no choices
  const accepted = runNFA(current, input.value);
  result.textContent = accepted ? "Accepted ✓" : "Rejected ✗";
  result.className = accepted ? "ok" : "no";
});

el("convert").addEventListener("click", () => {
  current = nfaToDfa(current);
  label += " → DFA";
  render();
});

el("minimize").addEventListener("click", () => {
  const dfa = isDeterministic(current) ? current : nfaToDfa(current);
  current = minimizeDFA(dfa);
  label += " → minimized";
  render();
});

el("step").addEventListener("click", () => {
  if (steps.length === 0 || pos >= runInput.length) {
    // Start a fresh run: show the starting state(s) first
    runInput = input.value;
    steps = traceNFA(current, runInput);
    pos = 0;
  } else {
    pos++;
  }
  showStep();
});

// Editing the string cancels the run in progress
input.addEventListener("input", clearRun);

loadExample();