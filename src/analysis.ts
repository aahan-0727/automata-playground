import type { Automaton } from "./automata";
import { EPSILON } from "./nfa";

// A DFA has no ε-moves and at most one transition per (state, symbol)
export function isDeterministic(m: Automaton): boolean {
  const seen = new Set<string>();
  for (const t of m.transitions) {
    if (t.on === EPSILON) return false;
    const key = JSON.stringify([t.from, t.on]);
    if (seen.has(key)) return false;
    seen.add(key);
  }
  return true;
}