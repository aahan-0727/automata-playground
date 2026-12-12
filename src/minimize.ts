import type { Automaton, State, Transition } from "./automata";

export const DEAD = "∅dead"; // temporary sink state, removed again at the end

export interface MinimizeStep {
  text: string;
  details: string[];
  marked: [State, State][]; // every distinguishable pair found so far
  fresh: [State, State][]; // the pairs marked in this step
}

export interface MinimizeTrace {
  machine: Automaton;
  tableStates: State[]; // the states in the table (includes the hidden dead state)
  steps: MinimizeStep[];
}

const show = (s: State): string => (s === DEAD ? "dead" : s);

export function minimizeDFATraced(dfa: Automaton): MinimizeTrace {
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
  const unreachable = dfa.states.filter((s) => !reach.has(s));

  // 2. Make the DFA complete: a missing transition goes to DEAD
  const states: State[] = [...reach, DEAD];
  const next = (s: State, a: string): State =>
    s === DEAD
      ? DEAD
      : dfa.transitions.find((t) => t.from === s && t.on === a)?.to ?? DEAD;
  const isAccepting = (s: State) => dfa.accepting.includes(s);

  // 3. Table-filling, recorded round by round
  const key = (p: State, q: State) => JSON.stringify([p, q].sort());
  const marked = new Set<string>();
  const markedPairs: [State, State][] = [];
  const mark = (p: State, q: State) => {
    marked.add(key(p, q));
    markedPairs.push([p, q]);
  };
  const steps: MinimizeStep[] = [];
  const record = (text: string, details: string[], fresh: [State, State][]) =>
    steps.push({ text, details, marked: [...markedPairs], fresh });

  record(
    unreachable.length > 0
      ? `Removed unreachable states: ${unreachable.join(", ")}.`
      : "Every state is reachable from the start state.",
    [
      "A hidden 'dead' state is added so that every state has a move on every symbol. It is removed again at the end.",
    ],
    []
  );

  // Round 0: accepting vs non-accepting can obviously be told apart
  const first: [State, State][] = [];
  for (let i = 0; i < states.length; i++) {
    for (let j = i + 1; j < states.length; j++) {
      const p = states[i]!;
      const q = states[j]!;
      if (isAccepting(p) !== isAccepting(q)) {
        mark(p, q);
        first.push([p, q]);
      }
    }
  }
  record(
    "Round 0: mark every pair where one state is accepting and the other is not.",
    [],
    first
  );

  // Later rounds: decide from the table as it stood at the start of the round
  for (let round = 1; ; round++) {
    const fresh: [State, State][] = [];
    const details: string[] = [];

    for (let i = 0; i < states.length; i++) {
      for (let j = i + 1; j < states.length; j++) {
        const p = states[i]!;
        const q = states[j]!;
        if (marked.has(key(p, q))) continue;
        for (const a of dfa.alphabet) {
          const tp = next(p, a);
          const tq = next(q, a);
          if (marked.has(key(tp, tq))) {
            fresh.push([p, q]);
            details.push(
              `${show(p)}, ${show(q)}: on "${a}" they go to ${show(tp)}, ${show(tq)}, which are already marked.`
            );
            break;
          }
        }
      }
    }

    if (fresh.length === 0) break;
    for (const [p, q] of fresh) mark(p, q);
    record(
      `Round ${round}: mark a pair if some symbol sends it to an already-marked pair.`,
      details,
      fresh
    );
  }

  // 4. Merge: each state is represented by the first state it's equivalent to
  const rep = new Map<State, State>();
  for (const s of states) {
    rep.set(s, states.find((t) => !marked.has(key(t, s)))!);
  }

  const groups = new Map<State, State[]>();
  for (const s of states) {
    const r = rep.get(s)!;
    groups.set(r, [...(groups.get(r) ?? []), s]);
  }
  const merged = [...groups.values()].filter((g) => g.length > 1);
  const mergeDetails = merged.map((g) => `Merge {${g.map(show).join(", ")}}`);
  if (merged.some((g) => g.includes(DEAD))) {
    mergeDetails.push("A group that contains 'dead' disappears from the result.");
  }
  record(
    merged.length === 0
      ? "No new pairs get marked, so we stop. No pair is left unmarked: this DFA is already minimal."
      : "No new pairs get marked, so we stop. The pairs left unmarked are equivalent, so each group becomes one state.",
    mergeDetails,
    []
  );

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
    machine: {
      states: newStates,
      alphabet: dfa.alphabet,
      start: startRep,
      accepting: newStates.filter(isAccepting),
      transitions,
    },
    tableStates: states,
    steps,
  };
}

export function minimizeDFA(dfa: Automaton): Automaton {
  return minimizeDFATraced(dfa).machine;
}