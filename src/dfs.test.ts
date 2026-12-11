import { describe, it, expect } from "vitest";
import type { Automaton } from "./automata";
import { runDFA } from "./dfa";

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

describe("runDFA (even number of 1s)", () => {
  it("accepts the empty string", () => {
    expect(runDFA(evenOnes, "")).toBe(true);
  });

  it("accepts strings with an even number of 1s", () => {
    expect(runDFA(evenOnes, "11")).toBe(true);
    expect(runDFA(evenOnes, "1010")).toBe(true);
  });

  it("rejects strings with an odd number of 1s", () => {
    expect(runDFA(evenOnes, "1")).toBe(false);
    expect(runDFA(evenOnes, "111")).toBe(false);
  });

  it("rejects when there is no matching transition", () => {
    expect(runDFA(evenOnes, "12")).toBe(false);
  });
});