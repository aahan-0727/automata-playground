import type { State } from "./automata";

export interface Point {
  x: number;
  y: number;
}

// Spread the states evenly around a circle, starting at the top
export function circleLayout(
  states: State[],
  width: number,
  height: number
): Map<State, Point> {
  const cx = width / 2;
  const cy = height / 2;
  const points = new Map<State, Point>();

  if (states.length === 1) {
    points.set(states[0]!, { x: cx, y: cy });
    return points;
  }

  const radius = Math.min(width, height) / 2 - 90;
  states.forEach((s, i) => {
    const angle = -Math.PI / 2 + (2 * Math.PI * i) / states.length;
    points.set(s, {
      x: cx + radius * Math.cos(angle),
      y: cy + radius * Math.sin(angle),
    });
  });
  return points;
}