# Automata Playground

A browser-based playground for finite automata. Simulate DFAs and NFAs, convert an NFA to a DFA, and minimize a DFA, all with tested TypeScript code.

**Live demo:** https://aahan-0727.github.io/automata-playground/

![Automata Playground showing a diagram of an NFA](docs/image.png)

## Features

- Run input strings on DFAs and NFAs, including ε-transitions
- Convert an NFA to an equivalent DFA (subset construction)
- Minimize a DFA (table-filling algorithm, with unreachable and dead states removed)
- Pick from built-in example machines and see each machine as a transition table
- Automated tests that check the conversion and minimization against the original machines on every short string

## Run it locally

```
git clone https://github.com/aahan-0727/automata-playground.git
cd automata-playground
npm install
npm run dev
Sample machines to load into the app are in the `examples/` folder.
```

Then open the link Vite prints (usually http://localhost:5173/).

## Run the tests

```
npm test
```

## Project structure

| File | What it does |
|---|---|
| `src/automata.ts` | Types describing an automaton (states, alphabet, transitions) |
| `src/dfa.ts` | DFA simulator |
| `src/nfa.ts` | NFA simulator with ε-closure |
| `src/subset.ts` | NFA to DFA conversion (subset construction) |
| `src/minimize.ts` | DFA minimization (table-filling) |
| `src/analysis.ts` | Checks whether a machine is deterministic |
| `src/examples.ts` | Built-in example machines |
| `src/main.ts` | Connects the engine to the web page |
| `src/*.test.ts` | Unit tests (Vitest) |

## Roadmap

- [x] Draw automata as diagrams (circles and arrows)
- [x] Step-by-step highlighting while a string is read
- [x] Show each step of NFA to DFA conversion and minimization
- [x] Save and load automata as JSON
- [x] Build your own automaton in the editor
- [ ] Regex conversion, PDAs, Turing machines

## How it was built

Built with the help of Claude (Anthropic) as an AI pair-programmer and tutor. I used this project to learn TypeScript, testing, Git workflows, and the automata algorithms. I set up the repo, typed and ran the code, debugged errors, and worked through each algorithm by hand alongside it.

## Tech

TypeScript, Vite, Vitest, GitHub Actions, GitHub Pages.

## License

MIT. See [LICENSE](LICENSE).
