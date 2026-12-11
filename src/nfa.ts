import type { Automaton, State } from "./automata";

// We write ε-transitions with this symbol in the "on" field
export const EPSILON = "ε";

// All states reachable from the given states using only ε-moves
export function epsilonClosure(nfa: Automaton, states: Set<State>): Set<State> {
  const closure = new Set(states);
  const stack = [...states];

  while (stack.length > 0) {
    const s = stack.pop()!;
    for (const t of nfa.transitions) {
      if (t.from === s && t.on === EPSILON && !closure.has(t.to)) {
        closure.add(t.to);
        stack.push(t.to);
      }
    }
  }
  return closure;
}

export function runNFA(nfa: Automaton, input: string): boolean {
  let current = epsilonClosure(nfa, new Set([nfa.start]));

  for (const symbol of input) {
    const next = new Set<State>();
    for (const s of current) {
      for (const t of nfa.transitions) {
        if (t.from === s && t.on === symbol) next.add(t.to);
      }
    }
    current = epsilonClosure(nfa, next);
  }

  return nfa.accepting.some((s) => current.has(s));
}