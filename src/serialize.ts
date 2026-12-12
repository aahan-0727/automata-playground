import type { Automaton, Transition } from "./automata";
import { validate } from "./editor";
import { EPSILON } from "./nfa";

export function toJson(m: Automaton): string {
  return JSON.stringify(m, null, 2); // 2 = indent with 2 spaces so it's readable
}

export type ParseResult =
  | { ok: true; machine: Automaton }
  | { ok: false; errors: string[] };

function isStringArray(x: unknown): x is string[] {
  return Array.isArray(x) && x.every((v) => typeof v === "string");
}

function isTransition(x: unknown): x is Transition {
  if (typeof x !== "object" || x === null) return false;
  const t = x as Record<string, unknown>;
  return (
    typeof t["from"] === "string" &&
    typeof t["on"] === "string" &&
    typeof t["to"] === "string"
  );
}

export function parseAutomaton(text: string): ParseResult {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return { ok: false, errors: ["This isn't valid JSON."] };
  }
  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    return { ok: false, errors: ["Expected a JSON object with the machine inside."] };
  }

  const d = data as Record<string, unknown>;
  const errors: string[] = [];
  if (!isStringArray(d["states"])) errors.push('"states" must be a list of text.');
  if (!isStringArray(d["alphabet"])) errors.push('"alphabet" must be a list of text.');
  if (typeof d["start"] !== "string") errors.push('"start" must be text.');
  if (!isStringArray(d["accepting"])) errors.push('"accepting" must be a list of text.');
  if (!Array.isArray(d["transitions"]) || !d["transitions"].every(isTransition)) {
    errors.push('"transitions" must be a list of { from, on, to } objects.');
  }
  if (errors.length > 0) return { ok: false, errors };

  const machine: Automaton = {
    states: d["states"] as string[],
    alphabet: d["alphabet"] as string[],
    start: d["start"] as string,
    accepting: d["accepting"] as string[],
    transitions: d["transitions"] as Transition[],
  };

  // Our simulators read the input one character at a time,
  // so every symbol must be a single character
  for (const s of machine.alphabet) {
    if ([...s].length !== 1 || s === EPSILON) {
      errors.push(`Alphabet symbol "${s}" must be a single character (not ε).`);
    }
  }
  errors.push(...validate(machine));
  if (errors.length > 0) return { ok: false, errors };

  return { ok: true, machine };
}