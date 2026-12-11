import type { Automaton } from "./automata";

export function runDFA(dfa: Automaton, input: string): boolean {
  let current = dfa.start;

  for (const symbol of input) {
    const move = dfa.transitions.find(
      (t) => t.from === current && t.on === symbol
    );

    // No transition for this symbol, so the machine is stuck: reject
    if (!move) return false;

    current = move.to;
  }

  return dfa.accepting.includes(current);
}