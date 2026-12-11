import type { Automaton, State, Transition } from "./automata";

const DEAD = "∅dead"; // temporary sink state, removed again at the end

export function minimizeDFA(dfa: Automaton): Automaton {
  // 1. Keep only states reachable from the start
  const reach = new Set<State>([dfa.start]);
  const stack: State[] = [dfa.start];
  while (stack.length > 0) {
    const s = stack.pop()!;
    for (const t of dfa.transitions) {
      if (t.from === s && !reach.has(t.to)) {
        reach.add(t.to);
        stack.push(t.to);
      }
    }
  }

  // 2. Make the DFA complete: a missing transition goes to DEAD
  const states: State[] = [...reach, DEAD];
  const next = (s: State, a: string): State =>
    s === DEAD
      ? DEAD
      : dfa.transitions.find((t) => t.from === s && t.on === a)?.to ?? DEAD;
  const isAccepting = (s: State) => dfa.accepting.includes(s);

  // 3. Table-filling: marked pairs are distinguishable
  const key = (p: State, q: State) => JSON.stringify([p, q].sort());
  const marked = new Set<string>();

  for (let i = 0; i < states.length; i++) {
    for (let j = i + 1; j < states.length; j++) {
        const p = states[i]!;
        const q = states[j]!;
        if (isAccepting(p) !== isAccepting(q)) {
        marked.add(key(p, q));
        }
    }
}

  let changed = true;
  while (changed) {
    changed = false;
    for (let i = 0; i < states.length; i++) {
      for (let j = i + 1; j < states.length; j++) {
        const p = states[i]!;
        const q = states[j]!;
        if (marked.has(key(p, q))) continue;
        for (const a of dfa.alphabet) {
          if (marked.has(key(next(p, a), next(q, a)))) {
            marked.add(key(p, q));
            changed = true;
            break;
          }
        }
      }
    }
  }

  // 4. Merge: each state is represented by the first state it's equivalent to
  const rep = new Map<State, State>();
  for (const s of states) {
    rep.set(s, states.find((t) => !marked.has(key(t, s)))!);
  }

  // 5. Drop the dead class (unless the language is empty and it's the start)
  const deadRep = rep.get(DEAD)!;
  const startRep = rep.get(dfa.start)!;
  const keep = (r: State) => r !== deadRep || r === startRep;

  const newStates = [...new Set(states.map((s) => rep.get(s)!))].filter(keep);
  const transitions: Transition[] = [];
  for (const s of newStates) {
    for (const a of dfa.alphabet) {
      const to = rep.get(next(s, a))!;
      if (keep(to)) transitions.push({ from: s, on: a, to });
    }
  }

  return {
    states: newStates,
    alphabet: dfa.alphabet,
    start: startRep,
    accepting: newStates.filter(isAccepting),
    transitions,
  };
}