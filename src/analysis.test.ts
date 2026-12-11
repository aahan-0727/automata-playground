import { describe, it, expect } from "vitest";
import { isDeterministic } from "./analysis";
import { examples } from "./examples";

describe("isDeterministic", () => {
  it("is true for a DFA", () => {
    expect(isDeterministic(examples[0]!.machine)).toBe(true);
  });

  it("is false when one symbol has two targets", () => {
    expect(isDeterministic(examples[1]!.machine)).toBe(false);
  });

  it("is false when there are ε-moves", () => {
    expect(isDeterministic(examples[2]!.machine)).toBe(false);
  });
});