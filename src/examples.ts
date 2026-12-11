import type { Automaton } from "./automata";
import { EPSILON } from "./nfa";

export const examples: { name: string; machine: Automaton }[] = [
  {
    name: "Even number of 1s (DFA)",
    machine: {
      states: ["even", "odd"],
      alphabet: ["0", "1"],
      start: "even",
      accepting: ["even"],
      transitions: [
        { from: "even", on: "0", to: "even" },
        { from: "even", on: "1", to: "odd" },
        { from: "odd", on: "0", to: "odd" },
        { from: "odd", on: "1", to: "even" },
      ],
    },
  },
  {
    name: "Ends with 01 (NFA)",
    machine: {
      states: ["q0", "q1", "q2"],
      alphabet: ["0", "1"],
      start: "q0",
      accepting: ["q2"],
      transitions: [
        { from: "q0", on: "0", to: "q0" },
        { from: "q0", on: "1", to: "q0" },
        { from: "q0", on: "0", to: "q1" },
        { from: "q1", on: "1", to: "q2" },
      ],
    },
  },
  {
    name: "Just 'a' with an ε-move (NFA)",
    machine: {
      states: ["s0", "s1", "s2"],
      alphabet: ["a"],
      start: "s0",
      accepting: ["s2"],
      transitions: [
        { from: "s0", on: EPSILON, to: "s1" },
        { from: "s1", on: "a", to: "s2" },
      ],
    },
  },
  {
    name: "Bloated even 1s (try Minimize)",
    machine: {
      states: ["e1", "o1", "e2", "o2"],
      alphabet: ["0", "1"],
      start: "e1",
      accepting: ["e1", "e2"],
      transitions: [
        { from: "e1", on: "0", to: "e2" },
        { from: "e1", on: "1", to: "o1" },
        { from: "e2", on: "0", to: "e1" },
        { from: "e2", on: "1", to: "o2" },
        { from: "o1", on: "0", to: "o2" },
        { from: "o1", on: "1", to: "e1" },
        { from: "o2", on: "0", to: "o1" },
        { from: "o2", on: "1", to: "e2" },
      ],
    },
  },
];