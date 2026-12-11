import { describe, it, expect } from "vitest";
import type { Automaton } from "./automata";
import { runDFA } from "./dfa";
import { minimizeDFA } from "./minimize";

// "Even number of 1s", but with 4 states where 2 are enough
const bloatedEvenOnes: Automaton = {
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
};

// Accepts only "a", with an explicit dead state "d"
const onlyA: Automaton = {
  states: ["s", "t", "d"],
  alphabet: ["a"],
  start: "s",
  accepting: ["t"],
  transitions: [
    { from: "s", on: "a", to: "t" },
    { from: "t", on: "a", to: "d" },
    { from: "d", on: "a", to: "d" },
  ],
};

function allStrings(alphabet: string[], maxLen: number): string[] {
  let result = [""];
  let layer = [""];
  for (let i = 0; i < maxLen; i++) {
    layer = layer.flatMap((s) => alphabet.map((c) => s + c));
    result = result.concat(layer);
  }
  return result;
}

describe("minimizeDFA", () => {
  it("merges equivalent states (4 -> 2)", () => {
    expect(minimizeDFA(bloatedEvenOnes).states.length).toBe(2);
  });

  it("accepts exactly the same strings as the original", () => {
    const small = minimizeDFA(bloatedEvenOnes);
    for (const s of allStrings(["0", "1"], 6)) {
      expect(runDFA(small, s)).toBe(runDFA(bloatedEvenOnes, s));
    }
  });

  it("removes unreachable states", () => {
    const withExtra: Automaton = {
      ...bloatedEvenOnes,
      states: [...bloatedEvenOnes.states, "x"],
      transitions: [
        ...bloatedEvenOnes.transitions,
        { from: "x", on: "0", to: "x" },
      ],
    };
    expect(minimizeDFA(withExtra).states.length).toBe(2);
  });

  it("removes the dead state but keeps the language", () => {
    const small = minimizeDFA(onlyA);
    expect(small.states.length).toBe(2);
    expect(runDFA(small, "a")).toBe(true);
    expect(runDFA(small, "aa")).toBe(false);
    expect(runDFA(small, "")).toBe(false);
  });
});