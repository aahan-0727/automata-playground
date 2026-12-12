import { describe, it, expect } from "vitest";
import { nfaToDfa, nfaToDfaTraced } from "./subset";
import { minimizeDFA, minimizeDFATraced } from "./minimize";
import { examples } from "./examples";

const endsWith01 = examples[1]!.machine;
const bloated = examples[3]!.machine;

describe("nfaToDfaTraced", () => {
  it("records one step per (state, symbol) plus a start and an end", () => {
    const { steps } = nfaToDfaTraced(endsWith01);
    expect(steps.length).toBe(8); // 1 start + 3 states x 2 symbols + 1 end
  });

  it("builds up to exactly the finished DFA", () => {
    const { dfa, steps } = nfaToDfaTraced(endsWith01);
    expect(steps[0]!.partial.states.length).toBe(1);
    expect(steps[steps.length - 1]!.partial).toEqual(dfa);
    expect(dfa).toEqual(nfaToDfa(endsWith01));
  });
});

describe("minimizeDFATraced", () => {
  it("marks 8 of the 10 pairs and merges 2 groups (bloated even 1s)", () => {
    const { steps, tableStates } = minimizeDFATraced(bloated);
    expect(tableStates.length).toBe(5); // 4 states + the hidden dead state
    const last = steps[steps.length - 1]!;
    expect(last.marked.length).toBe(8);
    expect(last.details.length).toBe(2);
  });

  it("gives the same machine as minimizeDFA", () => {
    expect(minimizeDFATraced(bloated).machine).toEqual(minimizeDFA(bloated));
  });
});