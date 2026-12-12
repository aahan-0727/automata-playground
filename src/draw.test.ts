import { describe, it, expect } from "vitest";
import { automatonToSvg } from "./draw";
import { examples } from "./examples";

describe("automatonToSvg", () => {
  it("draws every state of every example without errors", () => {
    for (const ex of examples) {
      const svg = automatonToSvg(ex.machine);
      for (const s of ex.machine.states) {
        expect(svg).toContain(s);
      }
    }
  });
  it("escapes special characters in state names", () => {
    const svg = automatonToSvg({
      states: ["<b>"],
      alphabet: ["a"],
      start: "<b>",
      accepting: [],
      transitions: [],
    });
    expect(svg).not.toContain("<b>");
    expect(svg).toContain("&lt;b&gt;");
  });
});