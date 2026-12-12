import type { Automaton, InputSymbol, State } from "./automata";
import { EPSILON } from "./nfa";

export function emptyAutomaton(): Automaton {
  return { states: [], alphabet: [], start: "", accepting: [], transitions: [] };
}

// "01", "0, 1" and "0 1" all mean the alphabet {0, 1}
export function parseAlphabet(text: string): InputSymbol[] {
  const symbols = [...text].filter(
    (c) => c.trim() !== "" && c !== "," && c !== EPSILON
  );
  return [...new Set(symbols)];
}

// Changing the alphabet also drops transitions on symbols that are gone
export function setAlphabet(m: Automaton, alphabet: InputSymbol[]): Automaton {
  return {
    ...m,
    alphabet,
    transitions: m.transitions.filter(
      (t) => t.on === EPSILON || alphabet.includes(t.on)
    ),
  };
}

// The first state you add becomes the start state automatically
export function addState(m: Automaton, name: string): Automaton {
  const clean = name.trim();
  if (clean === "" || m.states.includes(clean)) return m;
  return {
    ...m,
    states: [...m.states, clean],
    start: m.start === "" ? clean : m.start,
  };
}

export function removeState(m: Automaton, name: State): Automaton {
  const states = m.states.filter((s) => s !== name);
  return {
    ...m,
    states,
    start: m.start === name ? (states[0] ?? "") : m.start,
    accepting: m.accepting.filter((s) => s !== name),
    transitions: m.transitions.filter((t) => t.from !== name && t.to !== name),
  };
}

export function setStart(m: Automaton, name: State): Automaton {
  if (!m.states.includes(name)) return m;
  return { ...m, start: name };
}

export function toggleAccepting(m: Automaton, name: State): Automaton {
  if (!m.states.includes(name)) return m;
  return {
    ...m,
    accepting: m.accepting.includes(name)
      ? m.accepting.filter((s) => s !== name)
      : [...m.accepting, name],
  };
}

export function addTransition(
  m: Automaton,
  from: State,
  on: InputSymbol,
  to: State
): Automaton {
  const statesExist = m.states.includes(from) && m.states.includes(to);
  const symbolOk = on === EPSILON || m.alphabet.includes(on);
  const alreadyThere = m.transitions.some(
    (t) => t.from === from && t.on === on && t.to === to
  );
  if (!statesExist || !symbolOk || alreadyThere) return m;
  return { ...m, transitions: [...m.transitions, { from, on, to }] };
}

export function removeTransition(m: Automaton, index: number): Automaton {
  return { ...m, transitions: m.transitions.filter((_, i) => i !== index) };
}

// A list of everything wrong with the machine (empty list = all good)
export function validate(m: Automaton): string[] {
  const errors: string[] = [];
  if (m.states.length === 0) errors.push("Add at least one state.");
  if (m.alphabet.length === 0) errors.push("Add at least one symbol to the alphabet.");
  if (m.states.length > 0 && !m.states.includes(m.start)) {
    errors.push("Choose a start state.");
  }
  if (new Set(m.states).size !== m.states.length) {
    errors.push("State names must be unique.");
  }
  for (const t of m.transitions) {
    if (!m.states.includes(t.from) || !m.states.includes(t.to)) {
      errors.push(`Transition ${t.from} → ${t.to} uses a state that doesn't exist.`);
    } else if (t.on !== EPSILON && !m.alphabet.includes(t.on)) {
      errors.push(`Symbol "${t.on}" is not in the alphabet.`);
    }
  }
  return errors;
}