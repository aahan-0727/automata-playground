import type { Automaton } from "./automata";
import { EPSILON, runNFA, traceNFA } from "./nfa";
import { nfaToDfa } from "./subset";
import { minimizeDFA } from "./minimize";
import { isDeterministic } from "./analysis";
import { examples } from "./examples";
import { automatonToSvg } from "./draw";
import { escapeHtml as esc } from "./html";
import { parseAutomaton, toJson } from "./serialize";
import {
  addState,
  addTransition,
  emptyAutomaton,
  parseAlphabet,
  removeState,
  removeTransition,
  setAlphabet,
  setStart,
  toggleAccepting,
  validate,
} from "./editor";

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
const problems = el<HTMLParagraphElement>("problems");
const editor = el<HTMLDivElement>("editor");

// The machine currently shown, and its label
let current: Automaton = emptyAutomaton();
let label = "";

// State of a step-by-step run
let steps: Set<string>[] = [];
let pos = 0;
let runInput = "";

const ok = () => validate(current).length === 0;

// Forget any step-by-step run in progress
function clearRun() {
  steps = [];
  pos = 0;
  runInput = "";
  tape.innerHTML = "";
  result.textContent = "";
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
    .map((c, i) => `<span class="${i < pos ? "done" : ""}">${esc(c)}</span>`)
    .join("");

  if (finished) {
    result.textContent = accepted ? "Accepted ✓" : "Rejected ✗";
    result.className = accepted ? "ok" : "no";
  } else {
    result.textContent = "";
  }
}

function renderTable() {
  title.textContent = `${label}: ${current.states.length} states`;

  const symbols = [...current.alphabet];
  if (current.transitions.some((t) => t.on === EPSILON)) symbols.push(EPSILON);

  const head =
    "<tr><th>State</th>" +
    symbols.map((s) => `<th>${esc(s)}</th>`).join("") +
    "</tr>";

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
            .map((t) => esc(t.to));
          return `<td>${targets.length > 0 ? targets.join(", ") : "–"}</td>`;
        })
        .join("");
      return `<tr><td>${marker}${esc(state)}</td>${cells}</tr>`;
    })
    .join("");

  table.innerHTML = head + rows;
}

function renderEditor() {
  const stateOptions = current.states
    .map((s) => `<option value="${esc(s)}">${esc(s)}</option>`)
    .join("");
  const symbolOptions = [...current.alphabet, EPSILON]
    .map((s) => `<option value="${esc(s)}">${esc(s)}</option>`)
    .join("");

  const stateRows = current.states
    .map(
      (s) => `
      <tr>
        <td><input type="radio" name="start" data-act="start" data-state="${esc(s)}" ${s === current.start ? "checked" : ""}></td>
        <td><input type="checkbox" data-act="accept" data-state="${esc(s)}" ${current.accepting.includes(s) ? "checked" : ""}></td>
        <td>${esc(s)}</td>
        <td><button data-act="remove-state" data-state="${esc(s)}">Remove</button></td>
      </tr>`
    )
    .join("");

  const transitionRows = current.transitions
    .map(
      (t, i) => `
      <li>${esc(t.from)} —${esc(t.on)}→ ${esc(t.to)}
        <button data-act="remove-transition" data-index="${i}">Remove</button>
      </li>`
    )
    .join("");

  editor.innerHTML = `
    <div class="row">
      <label for="alphabet">Alphabet:</label>
      <input id="alphabet" value="${esc(current.alphabet.join(", "))}" size="10" placeholder="0, 1">
      <small>Single characters, like 0 1 or a b. Press Enter to apply.</small>
    </div>
    <div class="row">
      <input id="new-state" placeholder="State name, e.g. q0" size="14">
      <button data-act="add-state">Add state</button>
    </div>
    <table>
      <tr><th>Start</th><th>Accepting</th><th>State</th><th></th></tr>
      ${stateRows}
    </table>
    <div class="row">
      <select id="t-from">${stateOptions}</select>
      <select id="t-on">${symbolOptions}</select>
      <select id="t-to">${stateOptions}</select>
      <button data-act="add-transition">Add transition</button>
    </div>
    <ul>${transitionRows}</ul>`;
}

function render() {
  renderTable();
  renderEditor();
  problems.innerHTML = validate(current)
    .map((e) => esc(e))
    .join("<br>");
  clearRun();
}

// Every edit goes through here: swap in the new machine and redraw
function apply(next: Automaton) {
  current = next;
  render();
}

function addStateFromInput() {
  const name = el<HTMLInputElement>("new-state").value;
  const next = addState(current, name);
  if (next === current) {
    problems.textContent = "Enter a new state name that isn't already used.";
    return;
  }
  apply(next);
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

el("new").addEventListener("click", () => {
  current = emptyAutomaton();
  label = "My machine";
  render();
});

// One listener for the whole editor: each button says what it does
// in its data-act attribute
editor.addEventListener("click", (e) => {
  const target = e.target as HTMLElement;
  const act = target.dataset["act"];
  const name = target.dataset["state"] ?? "";

  switch (act) {
    case "add-state":
      addStateFromInput();
      break;
    case "remove-state":
      apply(removeState(current, name));
      break;
    case "start":
      apply(setStart(current, name));
      break;
    case "accept":
      apply(toggleAccepting(current, name));
      break;
    case "add-transition": {
      const from = el<HTMLSelectElement>("t-from").value;
      const on = el<HTMLSelectElement>("t-on").value;
      const to = el<HTMLSelectElement>("t-to").value;
      const next = addTransition(current, from, on, to);
      if (next === current) {
        problems.textContent =
          "Can't add that: it already exists, or you need states and symbols first.";
        return;
      }
      apply(next);
      break;
    }
    case "remove-transition":
      apply(removeTransition(current, Number(target.dataset["index"])));
      break;
  }
});

editor.addEventListener("change", (e) => {
  const target = e.target as HTMLInputElement;
  if (target.id === "alphabet") {
    apply(setAlphabet(current, parseAlphabet(target.value)));
  }
});

editor.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && (e.target as HTMLElement).id === "new-state") {
    addStateFromInput();
  }
});

el("run").addEventListener("click", () => {
  if (!ok()) return;
  // runNFA also works on a DFA, because a DFA is just an NFA with no choices
  const accepted = runNFA(current, input.value);
  result.textContent = accepted ? "Accepted ✓" : "Rejected ✗";
  result.className = accepted ? "ok" : "no";
});

el("step").addEventListener("click", () => {
  if (!ok()) return;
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

el("convert").addEventListener("click", () => {
  if (!ok()) return;
  current = nfaToDfa(current);
  label += " → DFA";
  render();
});

el("minimize").addEventListener("click", () => {
  if (!ok()) return;
  const dfa = isDeterministic(current) ? current : nfaToDfa(current);
  current = minimizeDFA(dfa);
  label += " → minimized";
  render();
});

el("download").addEventListener("click", () => {
  if (!ok()) return;
  const blob = new Blob([toJson(current)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "automaton.json";
  a.click();
  URL.revokeObjectURL(url);
});

el<HTMLInputElement>("load").addEventListener("change", async (e) => {
  const fileInput = e.target as HTMLInputElement;
  const file = fileInput.files?.[0];
  if (!file) return;

  const parsed = parseAutomaton(await file.text());
  const message = el("loadmsg");
  if (parsed.ok) {
    current = parsed.machine;
    label = file.name;
    message.textContent = "";
    render();
  } else {
    message.innerHTML = parsed.errors.map((err) => esc(err)).join("<br>");
  }
  fileInput.value = ""; // so choosing the same file again still triggers
});

loadExample();