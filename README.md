<p align="center">
  <img src="./public/icon.svg" width="56" height="56" alt="" />
</p>

<h1 align="center">Finite</h1>

<p align="center">
  <strong>See why a string is accepted or rejected.</strong><br />
  Build and step through DFA, NFA, and ε-NFA machines in English or বাংলা.
</p>

<p align="center">
  <a href="#quick-start"><strong>Try it locally</strong></a>
  &nbsp;·&nbsp;
  <a href="#walk-through-a-match">See how it works</a>
  &nbsp;·&nbsp;
  <a href="./PLAN.md">Roadmap</a>
</p>

<p align="center">
  <img src="./docs/simulator-preview.png" width="100%" alt="Finite in light mode. The path for 101 visits q₀, q₁, q₀ and q₁. The result below the input explains why it is accepted." />
</p>

## Walk through a match

The default machine accepts binary strings ending in `1`. Type `101` in **Input path** to see the three transitions. Select **Run** to replay from the start, then pause or step through the path. Switch to **Machine** to edit the diagram. Use **Edit** to show or hide the editor and **Analysis** to see the input tape, execution history, transition table and checks. Try `10` to see the same machine reject a string.

## What you can do

- **Draw machines.** Double-click the canvas to add a state, drag from a state's dot to connect two states, and click a transition to edit its symbols. Right-click for state, transition and canvas menus. Select several states with Shift and align, distribute, copy, paste or duplicate them. Automatic layout, snap to grid, minimap, lock and full screen live in the canvas toolbar.
- **Edit as a table.** The transition table is fully editable, highlights missing and conflicting DFA cells, and copies as Markdown or exports as CSV.
- **Simulate.** Step through DFA, NFA and ε-NFA runs, watch the input tape, follow the NFA computation tree, and test many inputs at once.
- **Understand mistakes.** Validation messages appear on the canvas and in the panel, with fixes you can preview and undo.
- **Convert and analyze.** The converter runs subset construction, ε-removal, Hopcroft minimization, equivalence with shortest counterexamples, union, intersection, difference, complement, concatenation, star and emptiness checks in a Web Worker, with step-by-step walkthroughs.
- **Learn and practise.** 26 example machines, 14 lessons and 8 practice problems in English and Bangla. Practice answers are checked by exact language equivalence.
- **Keep your work.** Projects auto-save to IndexedDB. Export JSON, PNG, SVG, DOT, CSV, Markdown or LaTeX, or copy a share link that stores the machine in the URL fragment. Nothing is uploaded.

Press <kbd>?</kbd> in the simulator for keyboard shortcuts and <kbd>⌘</kbd>/<kbd>Ctrl</kbd> + <kbd>K</kbd> for the command palette.

The editor uses native SVG and HTML. The interactive diagram and SVG export share the same transition geometry.

## Quick start

```sh
bun install
bun run dev
```

Open [localhost:3000](http://localhost:3000) and select **Open simulator**.

For deployment, set `NEXT_PUBLIC_SITE_URL` to the public origin before building so canonical links and social previews use the correct domain. On Vercel, the production URL is used by default.

## Scripts

| Script | What it does |
| --- | --- |
| `bun run check` | Lint, type check, translation key check and unit tests |
| `bun run test` | Unit and property-based tests (Vitest, fast-check) |
| `bun run test:coverage` | Unit tests with coverage |
| `bun run test:e2e` | Playwright end-to-end and accessibility tests against `bun run start` |
| `bun run build` | Production build |

## Project layout

- `src/lib/automata` — the framework-independent engine: simulation, validation, repairs, algorithms, serializers and layout.
- `src/components/simulator` — the editor, canvas, panels and simulation controls.
- `src/app/[locale]` — routes for the home page, simulator, examples, lessons, converter, practice, projects and about.
- `src/i18n/messages` — English and Bangla messages with identical keys.

See [docs/architecture.md](docs/architecture.md) for the main design decisions and [PLAN.md](PLAN.md) for the roadmap.
