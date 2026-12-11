import type { Automaton } from "./automata";

const evenOnes: Automaton = {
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
};

console.log(evenOnes);