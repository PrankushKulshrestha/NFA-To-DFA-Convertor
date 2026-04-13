# NFA → DFA Visualizer

An interactive web application that converts a **Nondeterministic Finite Automaton (NFA)** into an equivalent **Deterministic Finite Automaton (DFA)** using the **Subset Construction (Powerset Construction)** algorithm - step by step, with full graph visualization.

Built as HTML and JS files using **React** (via CDN), **Tailwind CSS**, and JavaScript. No backend, no build step, no dependencies to install.

---

## Live Usage

Just open `index.html` in any modern browser.

---

## Features

- **Subset Construction Algorithm** - fully implemented in the browser, including ε-closure computation
- **ε-transition support** - use `ε` as a symbol in your transitions
- **Three result views:**
  - **Graphs** - SVG diagrams of both the original NFA and resulting DFA, with directional arrows, self-loops, accept state double rings, and dead state (∅) rendering
  - **Tables** - NFA and DFA transition tables, clearly marked with `→` (start) and `*` (accept)
  - **Steps** - expandable accordion showing every subset construction step: move computation, ε-closure expansion, and the resulting DFA state
- **4 preset examples** - load instantly to explore different NFA types
- **Dark / Light mode** - follows your system preference on first visit, toggle in the header, persisted in `localStorage`
- **Keyboard shortcut** - `Ctrl + Enter` to convert

---

## How to Use

1. **Enter states** as a comma-separated list, e.g. `q0,q1,q2`
2. **Enter alphabet** symbols separated by commas, e.g. `a,b`
3. **Enter the start state**, e.g. `q0`
4. **Enter accept states** (comma-separated), e.g. `q2`
5. **Enter transitions** - one per line in the format `from,symbol,to`:
   ```
   q0,a,q1
   q1,b,q2
   q0,ε,q1
   ```
6. Click **Convert to DFA** or press `Ctrl + Enter`
7. Switch between the **Graphs**, **Tables**, and **Steps** tabs to explore the result

> Use `ε` (the actual epsilon character) as the symbol for epsilon transitions.

---

## Preset Examples

| Name | Language Accepted |
|---|---|
| Ends with 'ab' | Strings over {a,b} that end in `ab` |
| Contains '01' | Strings over {0,1} containing substring `01` |
| ε-transitions demo | NFA with epsilon moves, demonstrates closure computation |
| Contains '11' | Strings over {0,1} containing substring `11` |

---

## Tech Stack

| Layer | Technology |
|---|---|
| UI Framework | React 18 (via CDN, no build step) |
| Styling | Tailwind CSS (via CDN) |
| JSX Compilation | Babel Standalone (in-browser) |
| Fonts | DM Sans (headings) + Roboto (body) + Roboto Mono (code) |
| Backend | None - all logic runs in the browser |

---

## Algorithm - Subset Construction

The core algorithm lives in three functions:

```
epsilonClosure(states, transMap)
```
Returns all states reachable from the given states using only ε-transitions (including the states themselves). Uses an iterative stack.

```
move(states, symbol, transMap)
```
Returns all states reachable from the given states on a specific input symbol (no ε).

```
nfaToDfa(nfa)
```
The main conversion. Starts from `ε-closure({startState})`, then repeatedly:
1. Takes the next unprocessed DFA state (a subset of NFA states)
2. For each alphabet symbol, computes `ε-closure(move(subset, symbol))`
3. Creates a new DFA state if that subset hasn't been seen before
4. Repeats until no new DFA states are found

A DFA state is an **accept state** if any NFA state in its subset is an accept state.
The **dead state (∅)** is created when a transition leads to an empty set of NFA states.

**Worst-case complexity:** An n-state NFA can produce up to 2ⁿ DFA states. In practice, most subsets are unreachable, so the resulting DFA is usually much smaller.

---

## Project Structure

Everything lives in a single file:

```
nfa-dfa-visualizer.html
│
├── <head>          Font imports, Tailwind config, React/Babel CDN scripts
│
└── <script>        All application code (Babel-compiled JSX)
    │
    ├── epsilonClosure()    ε-closure computation
    ├── move()              NFA move function
    ├── nfaToDfa()          Subset construction algorithm
    ├── Graph               SVG graph renderer component
    ├── PRESETS             Four built-in NFA examples
    ├── App                 Main React component (state, UI, tabs)
    ├── InputField          Reusable labelled form field
    └── GraphBox            Reusable graph panel wrapper
```

---

## Concepts Explained

**ε-closure** - The set of all states reachable from a state (or set of states) using only epsilon transitions, including the starting states themselves.

**Subset (Powerset) Construction** - A technique that converts any NFA into an equivalent DFA. Each state in the DFA represents a *set* of states the NFA could simultaneously be in.

**Dead state (∅)** - When a transition leads nowhere (empty set of NFA states), it goes to the dead/trap state. It is non-accepting and loops back to itself on all inputs.

**Equivalence** - The DFA produced by subset construction accepts *exactly* the same strings as the original NFA. They recognize the same language.

---

## Browser Support

Works in any modern browser with ES6+ support: Chrome, Firefox, Safari, Edge. No installation, no server, no build tools required.