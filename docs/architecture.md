# Architecture and decisions

## Single source of truth

The machine model in `src/stores/machine-store.ts` is authoritative. The canvas, transition table, formal definition, validation, analysis and simulation are all derived from it. The canvas draws transitions with native SVG and positions HTML states in the same coordinate system. During a drag, temporary positions stay local until release so each drag creates one history entry.

History stores whole machine snapshots (up to 100). Edits can share a group key so typing a state name produces one undo step. Position-only edits do not increase the semantic revision, so they never reset a simulation.

## Engine boundaries

Everything in `src/lib/automata` is plain TypeScript with no React, store or translation imports:

- `engine` simulates with active state sets and iterative ε-closures. The computation tree is a separate preview and never decides acceptance.
- `validation` returns coded diagnostics. Messages are resolved in the UI from translation files.
- `algorithms` implements subset construction, ε-removal, Hopcroft minimization, product constructions, equivalence and inclusion with shortest counterexamples, complement, concatenation, star and graph analysis. Resource limits throw `LimitError`, which the UI reports as inconclusive rather than guessing.
- `serializers` produces transition tables, the formal definition (text, LaTeX, Markdown), CSV with formula-injection protection, DOT and SVG with escaping, and compressed share snapshots validated with Zod on load.
- `edit.ts` contains pure editing operations used by the canvas, table, keyboard shortcuts and command palette.

Expensive algorithms run in `src/workers/automata.worker.ts`. The converter can cancel a run by terminating the worker, and results from a cancelled run are ignored.

## Persistence

Projects live in IndexedDB through Dexie (`src/lib/db.ts`). Saving is debounced and flushed on navigation. Each save compares the stored `updatedAt` with the last value this tab saw; a newer value means another tab changed the project, and the user chooses which version to keep. Storage errors are surfaced, never swallowed. Preferences (grid, snap, minimap, practice progress) use localStorage.

## Internationalization

English and Bangla messages have identical keys, enforced by a unit test, a static key checker (`scripts/check-messages.ts`) and an ICU syntax test. Literal braces in set notation are escaped as `'{'…'}'`. Machine labels and input symbols are never translated or converted; Bangla digits stay Bangla digits.

## Testing

Unit tests cover the engine, validation, algorithms, serializers, storage, limits and every example machine. Property-based tests (fast-check) check language preservation across conversion, minimization and ε-removal, double complement, serialization round trips, self-equivalence, ε-closure idempotence and that reported counterexamples really distinguish the machines. Playwright covers editing, simulation, conversion, persistence, language and theme switching, the mobile editor, keyboard workflows, and axe accessibility scans.
