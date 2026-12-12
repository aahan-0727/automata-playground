import type { Automaton, State } from "./automata";
import { circleLayout, type Point } from "./layout";
import { escapeHtml as esc } from "./html";

const R = 26; // radius of a state circle

function pairKey(from: State, to: State): string {
  return JSON.stringify([from, to]);
}

// A transition from a state back to itself: a small loop on the outer side
function loop(p: Point, label: string, cx: number, cy: number): string {
  const dx = p.x - cx;
  const dy = p.y - cy;
  const phi = dx === 0 && dy === 0 ? -Math.PI / 2 : Math.atan2(dy, dx);
  const a1 = phi - 0.5;
  const a2 = phi + 0.5;
  const out = R + 40;

  const sx = p.x + R * Math.cos(a1);
  const sy = p.y + R * Math.sin(a1);
  const ex = p.x + R * Math.cos(a2);
  const ey = p.y + R * Math.sin(a2);
  const c1x = p.x + out * Math.cos(a1);
  const c1y = p.y + out * Math.sin(a1);
  const c2x = p.x + out * Math.cos(a2);
  const c2y = p.y + out * Math.sin(a2);
  const lx = p.x + (R + 36) * Math.cos(phi);
  const ly = p.y + (R + 36) * Math.sin(phi);

  return (
    `<path d="M ${sx} ${sy} C ${c1x} ${c1y} ${c2x} ${c2y} ${ex} ${ey}" class="edge" marker-end="url(#arrow)"/>` +
    `<text x="${lx}" y="${ly}" class="label">${label}</text>`
  );
}

// An arrow between two different states. If the reverse arrow also exists,
// we bend this one so the two don't sit on top of each other.
function arrow(a: Point, b: Point, label: string, curved: boolean): string {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy);
  const ux = dx / len; // unit vector from a to b
  const uy = dy / len;
  const nx = -uy; // unit vector at a right angle to it
  const ny = ux;
  const bend = curved ? 35 : 0;

  // Start and end on the edge of each circle, not at its centre
  const sx = a.x + ux * R;
  const sy = a.y + uy * R;
  const ex = b.x - ux * R;
  const ey = b.y - uy * R;
  // The curve's control point pulls the line sideways
  const qx = (a.x + b.x) / 2 + nx * bend * 2;
  const qy = (a.y + b.y) / 2 + ny * bend * 2;
  // The middle of the curve, where we put the label
  const mx = 0.25 * sx + 0.5 * qx + 0.25 * ex + nx * 12;
  const my = 0.25 * sy + 0.5 * qy + 0.25 * ey + ny * 12;

  return (
    `<path d="M ${sx} ${sy} Q ${qx} ${qy} ${ex} ${ey}" class="edge" marker-end="url(#arrow)"/>` +
    `<text x="${mx}" y="${my}" class="label">${label}</text>`
  );
}
export interface DrawOptions {
  active?: Set<State> | undefined; // states to light up
  verdict?: "accept" | "reject" | undefined; // colour them at the end of a run
}

export function automatonToSvg(
  m: Automaton,
  width = 600,
  height = 400,
  options: DrawOptions = {}
): string {
  const pos = circleLayout(m.states, width, height);
  const at = (s: State): Point => {
    const p = pos.get(s);
    if (!p) throw new Error(`No position for state ${s}`);
    return p;
  };

  // Merge parallel transitions: A -0-> B and A -1-> B become one arrow "0, 1"
  const grouped = new Map<string, { from: State; to: State; symbols: string[] }>();
  for (const t of m.transitions) {
    const key = pairKey(t.from, t.to);
    const entry = grouped.get(key);
    if (entry) entry.symbols.push(t.on);
    else grouped.set(key, { from: t.from, to: t.to, symbols: [t.on] });
  }

  let edges = "";
  for (const { from, to, symbols } of grouped.values()) {
    const label = esc(symbols.join(", "));
    edges +=
      from === to
        ? loop(at(from), label, width / 2, height / 2)
        : arrow(at(from), at(to), label, grouped.has(pairKey(to, from)));
  }

  // Accepting states get a second, inner circle
  let nodes = "";
  for (const s of m.states) {
    const p = at(s);
    const ring = m.accepting.includes(s)
      ? `<circle cx="${p.x}" cy="${p.y}" r="${R - 5}" class="ring"/>`
      : "";
    const classes = ["state"];
    if (options.active?.has(s)) {
      classes.push("active");
      if (options.verdict) classes.push(options.verdict);
    }
    nodes +=
      `<g class="${classes.join(" ")}"><circle cx="${p.x}" cy="${p.y}" r="${R}"/>${ring}` +
      `<text x="${p.x}" y="${p.y}" class="name">${esc(s)}</text></g>`;
  }

  // A short arrow pointing at the start state
    let startArrow = "";
  if (pos.has(m.start)) {
    const sp = at(m.start);
    startArrow = `<path d="M ${sp.x - R - 40} ${sp.y} L ${sp.x - R} ${sp.y}" class="edge" marker-end="url(#arrow)"/>`;
  }

  return (
    `<svg viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Automaton diagram">` +
    `<defs><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="10" markerHeight="10" markerUnits="userSpaceOnUse" orient="auto">` +
    `<path d="M 0 0 L 10 5 L 0 10 z" fill="#333"/></marker></defs>` +
    edges +
    startArrow +
    nodes +
    `</svg>`
  );
}