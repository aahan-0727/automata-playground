import { describe, it, expect } from "vitest";
import type { Automaton } from "./automata";
import { runNFA, EPSILON } from "./nfa";
import { runDFA } from "./dfa";
import { nfaToDfa } from "./subset";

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

// Every string over the alphabet up to a given length
function allStrings(alphabet: string[], maxLen: number): string[] {
  let result = [""];
  let layer = [""];
  for (let i = 0; i < maxLen; i++) {
    layer = layer.flatMap((s) => alphabet.map((c) => s + c));
    result = result.concat(layer);
  }
  return result;
}

describe("nfaToDfa", () => {
  it("matches the NFA on every string up to length 6 (ends with 01)", () => {
    const dfa = nfaToDfa(endsWith01);
    for (const s of allStrings(["0", "1"], 6)) {
      expect(runDFA(dfa, s)).toBe(runNFA(endsWith01, s));
    }
  });

  it("matches the NFA with ε-moves", () => {
    const dfa = nfaToDfa(epsilonA);
    for (const s of allStrings(["a"], 5)) {
      expect(runDFA(dfa, s)).toBe(runNFA(epsilonA, s));
    }
  });

  it("builds the expected number of states for ends-with-01", () => {
    expect(nfaToDfa(endsWith01).states.length).toBe(3);
  });
});