import { describe, it, expect } from "vitest";
import { circleLayout } from "./layout";

describe("circleLayout", () => {
  it("puts a single state in the centre", () => {
    const p = circleLayout(["a"], 600, 400).get("a");
    expect(p).toEqual({ x: 300, y: 200 });
  });

  it("places every state the same distance from the centre", () => {
    const layout = circleLayout(["a", "b", "c", "d", "e"], 600, 400);
    for (const p of layout.values()) {
      expect(Math.hypot(p.x - 300, p.y - 200)).toBeCloseTo(110);
    }
  });

  it("gives every state its own position", () => {
    const layout = circleLayout(["a", "b", "c", "d"], 600, 400);
    const spots = new Set(
      [...layout.values()].map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`)
    );
    expect(spots.size).toBe(4);
  });
});