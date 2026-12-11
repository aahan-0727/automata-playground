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

// The set of states the machine is in before reading anything,
// then after each symbol of the input
export function traceNFA(nfa: Automaton, input: string): Set<State>[] {
  let current = epsilonClosure(nfa, new Set([nfa.start]));
  const steps = [current];

  for (const symbol of input) {
    const next = new Set<State>();
    for (const s of current) {
      for (const t of nfa.transitions) {
        if (t.from === s && t.on === symbol) next.add(t.to);
      }
    }
    current = epsilonClosure(nfa, next);
    steps.push(current);
  }
  return steps;
}

export function runNFA(nfa: Automaton, input: string): boolean {
  const steps = traceNFA(nfa, input);
  const last = steps[steps.length - 1]!;
  return nfa.accepting.some((s) => last.has(s));
}