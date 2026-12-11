import type { Automaton, State, Transition } from "./automata";
import { epsilonClosure } from "./nfa";

// Name a DFA state after the set of NFA states it stands for, like "{q0,q1}"
function nameOf(set: Set<State>): State {
  return "{" + [...set].sort().join(",") + "}";
}

export function nfaToDfa(nfa: Automaton): Automaton {
  const startSet = epsilonClosure(nfa, new Set([nfa.start]));
  const startName = nameOf(startSet);

  // Every DFA state discovered so far: name -> the set it represents
  const seen = new Map<State, Set<State>>([[startName, startSet]]);
  const queue: Set<State>[] = [startSet];
  const transitions: Transition[] = [];

  while (queue.length > 0) {
    const currentSet = queue.shift()!;
    const currentName = nameOf(currentSet);

    for (const symbol of nfa.alphabet) {
      // Where can we get to from any state in the set, on this symbol?
      const moved = new Set<State>();
      for (const s of currentSet) {
        for (const t of nfa.transitions) {
          if (t.from === s && t.on === symbol) moved.add(t.to);
        }
      }

      const target = epsilonClosure(nfa, moved);
      if (target.size === 0) continue; // dead end, no transition

      const targetName = nameOf(target);
      if (!seen.has(targetName)) {
        seen.set(targetName, target);
        queue.push(target);
      }
      transitions.push({ from: currentName, on: symbol, to: targetName });
    }
  }

  const states = [...seen.keys()];
  const accepting = states.filter((name) =>
    nfa.accepting.some((a) => seen.get(name)!.has(a))
  );

  return { states, alphabet: nfa.alphabet, start: startName, accepting, transitions };
}