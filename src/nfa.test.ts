import { describe, it, expect } from "vitest";
import type { Automaton } from "./automata";
import { runNFA, EPSILON } from "./nfa";

// Accepts binary strings that end in "01" (genuinely nondeterministic)
const endsWith01: Automaton = {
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
};

// Accepts only "a", but needs a free ε-move first
const epsilonA: Automaton = {
  states: ["s0", "s1", "s2"],
  alphabet: ["a"],
  start: "s0",
  accepting: ["s2"],
  transitions: [
    { from: "s0", on: EPSILON, to: "s1" },
    { from: "s1", on: "a", to: "s2" },
  ],
};

describe("runNFA (ends with 01)", () => {
  it("accepts strings ending in 01", () => {
    expect(runNFA(endsWith01, "01")).toBe(true);
    expect(runNFA(endsWith01, "1101")).toBe(true);
  });

  it("rejects other strings", () => {
    expect(runNFA(endsWith01, "")).toBe(false);
    expect(runNFA(endsWith01, "10")).toBe(false);
    expect(runNFA(endsWith01, "011")).toBe(false);
  });
});

describe("runNFA (epsilon moves)", () => {
  it("follows ε-transitions for free", () => {
    expect(runNFA(epsilonA, "a")).toBe(true);
  });

  it("still rejects wrong input", () => {
    expect(runNFA(epsilonA, "")).toBe(false);
    expect(runNFA(epsilonA, "aa")).toBe(false);
  });
});