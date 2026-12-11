// A state is identified by its name, like "q0"
export type State = string;

// One input character, like "a" or "1"
export type InputSymbol = string;

// "From state X, reading symbol Y, go to state Z"
export interface Transition {
  from: State;
  on: InputSymbol;
  to: State;
}

// The full description of an automaton
export interface Automaton {
  states: State[];
  alphabet: InputSymbol[];
  start: State;
  accepting: State[];
  transitions: Transition[];
}