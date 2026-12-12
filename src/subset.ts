import type { Automaton, State, Transition } from "./automata";
import { epsilonClosure } from "./nfa";

export interface SubsetStep {
  text: string;
  partial: Automaton; // the DFA built so far
}

export interface SubsetTrace {
  dfa: Automaton;
  steps: SubsetStep[];
}

// Name a DFA state after the set of NFA states it stands for, like "{q0,q1}"
function nameOf(set: Set<State>): State {
  return "{" + [...set].sort().join(",") + "}";
}

export function nfaToDfaTraced(nfa: Automaton): SubsetTrace {
  const startSet = epsilonClosure(nfa, new Set([nfa.start]));
  const startName = nameOf(startSet);

  // Every DFA state discovered so far: name -> the set it represents
  const seen = new Map<State, Set<State>>([[startName, startSet]]);
  const queue: Set<State>[] = [startSet];
  const transitions: Transition[] = [];
  const steps: SubsetStep[] = [];

  // The DFA as it looks right now
  const build = (): Automaton => {
    const states = [...seen.keys()];
    return {
      states,
      alphabet: nfa.alphabet,
      start: startName,
      accepting: states.filter((name) =>
        nfa.accepting.some((a) => seen.get(name)!.has(a))
      ),
      transitions: [...transitions],
    };
  };

  steps.push({
    text: `Start: the ε-closure of ${nfa.start} is ${startName}. That set of NFA states becomes the DFA's start state.`,
    partial: build(),
  });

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

      if (target.size === 0) {
        steps.push({
          text: `From ${currentName} on "${symbol}": nothing is reachable, so there is no transition.`,
          partial: build(),
        });
        continue;
      }

      const targetName = nameOf(target);
      const isNew = !seen.has(targetName);
      if (isNew) {
        seen.set(targetName, target);
        queue.push(target);
      }
      transitions.push({ from: currentName, on: symbol, to: targetName });

      const closureNote =
        moved.size === target.size ? "" : `, and with ε-moves ${targetName}`;
      steps.push({
        text:
          `From ${currentName} on "${symbol}": the NFA can reach ${nameOf(moved)}${closureNote}. ` +
          (isNew ? "That is a new DFA state." : "We already have that DFA state."),
        partial: build(),
      });
    }
  }

  const dfa = build();
  steps.push({
    text:
      "Done. Every set of NFA states we can be in is now a DFA state. A DFA state is accepting when its set contains an accepting NFA state (" +
      (nfa.accepting.join(", ") || "none") +
      ").",
    partial: dfa,
  });

  return { dfa, steps };
}

export function nfaToDfa(nfa: Automaton): Automaton {
  return nfaToDfaTraced(nfa).dfa;
}