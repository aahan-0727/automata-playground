import { describe, it, expect } from "vitest";
import {
  addState,
  addTransition,
  emptyAutomaton,
  parseAlphabet,
  removeState,
  setAlphabet,
  toggleAccepting,
  validate,
} from "./editor";
import { examples } from "./examples";
import { EPSILON } from "./nfa";

describe("parseAlphabet", () => {
  it("treats '01' and '0, 1' the same", () => {
    expect(parseAlphabet("01")).toEqual(["0", "1"]);
    expect(parseAlphabet("0, 1")).toEqual(["0", "1"]);
  });

  it("drops duplicates and ε", () => {
    expect(parseAlphabet("a a ε b")).toEqual(["a", "b"]);
  });
});

describe("addState / removeState", () => {
  it("makes the first state the start state", () => {
    expect(addState(emptyAutomaton(), "q0").start).toBe("q0");
  });

  it("ignores empty and duplicate names", () => {
    const m = addState(emptyAutomaton(), "q0");
    expect(addState(m, "q0")).toBe(m);
    expect(addState(m, "   ")).toBe(m);
  });

  it("removes a state and everything that touched it", () => {
    let m = setAlphabet(emptyAutomaton(), ["a"]);
    m = addState(addState(m, "q0"), "q1");
    m = toggleAccepting(m, "q1");
    m = addTransition(m, "q0", "a", "q1");
    m = removeState(m, "q1");
    expect(m.states).toEqual(["q0"]);
    expect(m.accepting).toEqual([]);
    expect(m.transitions).toEqual([]);
  });

  it("moves the start state when the start state is removed", () => {
    let m = addState(addState(emptyAutomaton(), "a"), "b");
    m = removeState(m, "a");
    expect(m.start).toBe("b");
  });
});

describe("addTransition", () => {
  const base = setAlphabet(
    addState(addState(emptyAutomaton(), "q0"), "q1"),
    ["a"]
  );

  it("rejects unknown states, unknown symbols and duplicates", () => {
    expect(addTransition(base, "q0", "b", "q1")).toBe(base);
    expect(addTransition(base, "q0", "a", "zzz")).toBe(base);
    const once = addTransition(base, "q0", "a", "q1");
    expect(once.transitions.length).toBe(1);
    expect(addTransition(once, "q0", "a", "q1")).toBe(once);
  });

  it("allows ε-transitions even though ε is not in the alphabet", () => {
    expect(addTransition(base, "q0", EPSILON, "q1").transitions.length).toBe(1);
  });
});

describe("setAlphabet", () => {
  it("drops transitions on removed symbols but keeps ε-moves", () => {
    let m = setAlphabet(addState(addState(emptyAutomaton(), "q0"), "q1"), ["a", "b"]);
    m = addTransition(m, "q0", "a", "q1");
    m = addTransition(m, "q0", "b", "q1");
    m = addTransition(m, "q0", EPSILON, "q1");
    m = setAlphabet(m, ["a"]);
    expect(m.transitions.map((t) => t.on)).toEqual(["a", EPSILON]);
  });
});

describe("validate", () => {
  it("reports problems for an empty machine", () => {
    expect(validate(emptyAutomaton()).length).toBeGreaterThan(0);
  });

  it("finds no problems in any built-in example", () => {
    for (const ex of examples) {
      expect(validate(ex.machine)).toEqual([]);
    }
  });
});