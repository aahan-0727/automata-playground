import { describe, it, expect } from "vitest";
import { parseAutomaton, toJson } from "./serialize";
import { examples } from "./examples";

describe("save and load", () => {
  it("loads back exactly what it saved (every example)", () => {
    for (const ex of examples) {
      const result = parseAutomaton(toJson(ex.machine));
      expect(result.ok).toBe(true);
      if (result.ok) expect(result.machine).toEqual(ex.machine);
    }
  });

  it("rejects text that isn't JSON", () => {
    expect(parseAutomaton("hello").ok).toBe(false);
  });

  it("rejects JSON with the wrong shape", () => {
    expect(parseAutomaton('{"states": "q0"}').ok).toBe(false);
    expect(parseAutomaton("[1, 2, 3]").ok).toBe(false);
  });

  it("rejects a transition that uses a state that doesn't exist", () => {
    const bad = {
      states: ["a"],
      alphabet: ["x"],
      start: "a",
      accepting: [],
      transitions: [{ from: "a", on: "x", to: "zzz" }],
    };
    expect(parseAutomaton(JSON.stringify(bad)).ok).toBe(false);
  });

  it("rejects multi-character symbols", () => {
    const bad = {
      states: ["a"],
      alphabet: ["ab"],
      start: "a",
      accepting: [],
      transitions: [],
    };
    expect(parseAutomaton(JSON.stringify(bad)).ok).toBe(false);
  });
});