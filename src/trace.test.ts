import { describe, it, expect } from "vitest";
import { traceNFA } from "./nfa";
import { examples } from "./examples";

const endsWith01 = examples[1]!.machine;
const epsilonA = examples[2]!.machine;

describe("traceNFA", () => {
  it("gives the start set plus one set per symbol", () => {
    const steps = traceNFA(endsWith01, "1101");
    expect(steps.length).toBe(5);
    expect([...steps[0]!].sort()).toEqual(["q0"]);
  });

  it("shows the NFA in several states at once", () => {
    const steps = traceNFA(endsWith01, "1101");
    expect([...steps[3]!].sort()).toEqual(["q0", "q1"]);
    expect([...steps[4]!].sort()).toEqual(["q0", "q2"]);
  });

  it("includes ε-moves in the starting set", () => {
    const steps = traceNFA(epsilonA, "");
    expect([...steps[0]!].sort()).toEqual(["s0", "s1"]);
  });
});