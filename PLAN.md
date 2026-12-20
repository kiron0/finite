# Finite — Advanced Finite Automata Simulator

> Build. Visualize. Simulate.

An interactive, educational, bilingual finite automata simulator for
designing, validating, simulating, converting, and analyzing DFA, NFA,
and ε-NFA machines.

## 1. Project Overview

| Property | Details |
| --- | --- |
| Project Name | Finite |
| Repository | kiron0/finite |
| Website | finite.kiron.dev (proposed) |
| Author | Toufiq Hasan Kiron |
| Framework | Next.js 16 |
| Language | TypeScript |
| UI Library | shadcn/ui |
| Styling | Tailwind CSS 4 |
| Package Manager | Bun |
| Languages | English and বাংলা |
| Architecture | Local-first, client-side execution |
| Deployment | Vercel |
| License | MIT (proposed) |

### Reference Project

https://github.com/kiron0/devkit

Follow DevKit's existing conventions for project organization,
component composition, styling, providers, configuration, naming,
code formatting, and developer tooling.

---

## 2. Project Goals

- Provide an interactive finite automata construction environment.
- Support DFA, NFA, and ε-NFA.
- Visualize state transitions in real time.
- Validate automata according to formal mathematical definitions.
- Explain validation errors with actionable solutions.
- Support step-by-step and automatic simulation.
- Support multiple input string testing.
- Provide complete English and Bangla localization.
- Help university students understand Theory of Computation.
- Provide advanced automata conversion and analysis algorithms.
- Run computations locally in the browser.
- Allow users to save, import, export, and share machines.
- Require no authentication for core functionality.

---

## 3. Technology Stack

### Core Technologies

| Technology | Purpose |
| --- | --- |
| Next.js 16 | App Router and application framework |
| React 19 | Component architecture |
| TypeScript | Strict type safety |
| Tailwind CSS 4 | Styling |
| shadcn/ui | Reusable UI components |
| Radix UI | Accessible UI primitives |
| Bun | Package management and scripts |

### Additional Dependencies

| Package | Purpose |
| --- | --- |
| Native SVG and HTML | Interactive automata canvas |
| katex | Typeset formal definitions and lesson formulas |
| zustand | Editor and simulation state |
| immer | Immutable state updates |
| zod | Runtime schema validation |
| next-intl | English and Bangla internationalization |
| next-themes | Dark and light themes |
| lucide-react | Icons |
| elkjs | Automatic graph layout |
| dexie | IndexedDB project persistence |
| nanoid | Unique identifiers |
| motion | Optional interface animations |
| html-to-image | Diagram image export |
| jspdf | PDF export |
| clsx | Conditional class names |
| tailwind-merge | Tailwind class merging |
| class-variance-authority | Component variants |
| cmdk | Command palette |
| nextjs-toploader | Navigation progress |

### Development and Testing

| Package | Purpose |
| --- | --- |
| Vitest | Unit and integration testing |
| Testing Library | Component testing |
| Playwright | End-to-end testing |
| fast-check | Property-based algorithm testing |
| ESLint | Code quality |
| Prettier | Formatting |
| prettier-plugin-tailwindcss | Tailwind class ordering |
| @ianvs/prettier-plugin-sort-imports | Import ordering |

Use compatible stable dependency versions and commit the Bun lockfile.

---

## 4. Development Conventions

Follow the conventions used in kiron0/devkit.

### General Rules

- Use the Next.js App Router.
- Use the `src/` directory.
- Enable strict TypeScript.
- Use the `@/*` alias for `./src/*`.
- Use named exports for reusable components and utilities.
- Use default exports where required by Next.js.
- Use functional React components.
- Use kebab-case filenames and directories.
- Use PascalCase component names.
- Use camelCase variables and functions.
- Use double quotes.
- Avoid unnecessary semicolons.
- Keep route files small.
- Keep business logic outside React components.
- Use Server Components by default.
- Add `"use client"` only where interactivity requires it.
- Use feature-level `index.tsx` entry points.
- Use barrel exports where they improve imports.
- Avoid circular dependencies.
- Avoid `any`.
- Keep all user-facing strings in translation files.
- Read installed Next.js documentation before implementing
  version-sensitive framework features.

### shadcn/ui Configuration

Match DevKit's `components.json` conventions.

```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "new-york",
  "rsc": true,
  "tsx": true,
  "tailwind": {
    "config": "",
    "css": "src/styles/globals.css",
    "baseColor": "zinc",
    "cssVariables": true,
    "prefix": ""
  },
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils",
    "ui": "@/components/ui",
    "lib": "@/lib",
    "hooks": "@/hooks"
  },
  "iconLibrary": "lucide"
}
```

---

## 5. Project Structure

The following structure extends DevKit's existing organization with
simulator-specific modules.

```text
finite/
├── public/
│   ├── images/
│   ├── icons/
│   ├── examples/
│   ├── favicon.ico
│   ├── logo.svg
│   ├── og.png
│   └── site.webmanifest
│
├── src/
│   ├── app/
│   │   ├── [locale]/
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx
│   │   │   ├── loading.tsx
│   │   │   ├── error.tsx
│   │   │   ├── not-found.tsx
│   │   │   │
│   │   │   ├── simulator/
│   │   │   │   ├── page.tsx
│   │   │   │   └── [type]/
│   │   │   │       └── page.tsx
│   │   │   │
│   │   │   ├── examples/
│   │   │   │   ├── page.tsx
│   │   │   │   └── [slug]/
│   │   │   │       └── page.tsx
│   │   │   │
│   │   │   ├── learn/
│   │   │   │   ├── page.tsx
│   │   │   │   └── [slug]/
│   │   │   │       └── page.tsx
│   │   │   │
│   │   │   ├── converter/
│   │   │   │   └── page.tsx
│   │   │   ├── projects/
│   │   │   │   └── page.tsx
│   │   │   ├── playground/
│   │   │   │   └── page.tsx
│   │   │   └── about/
│   │   │       └── page.tsx
│   │   │
│   │   ├── robots.ts
│   │   └── sitemap.ts
│   │
│   ├── components/
│   │   ├── ui/
│   │   ├── icons/
│   │   │   └── index.tsx
│   │   │
│   │   ├── common/
│   │   │   ├── index.ts
│   │   │   ├── header.tsx
│   │   │   ├── footer.tsx
│   │   │   ├── logo.tsx
│   │   │   ├── theme-toggle.tsx
│   │   │   ├── language-switcher.tsx
│   │   │   ├── command-menu.tsx
│   │   │   ├── keyboard-shortcuts.tsx
│   │   │   ├── empty-state.tsx
│   │   │   ├── error-boundary.tsx
│   │   │   └── scroll-to-top.tsx
│   │   │
│   │   ├── home/
│   │   │   ├── index.tsx
│   │   │   ├── header.tsx
│   │   │   ├── hero.tsx
│   │   │   ├── demo.tsx
│   │   │   ├── features.tsx
│   │   │   ├── featured-examples.tsx
│   │   │   ├── how-it-works.tsx
│   │   │   ├── faq.tsx
│   │   │   └── footer.tsx
│   │   │
│   │   ├── simulator/
│   │   │   ├── index.tsx
│   │   │   ├── simulator-header.tsx
│   │   │   ├── simulator-toolbar.tsx
│   │   │   ├── simulator-sidebar.tsx
│   │   │   ├── simulator-workspace.tsx
│   │   │   ├── simulator-status-bar.tsx
│   │   │   │
│   │   │   ├── canvas/
│   │   │   │   ├── index.tsx
│   │   │   │   ├── state-node.tsx
│   │   │   │   ├── transition-edge.tsx
│   │   │   │   ├── self-loop-edge.tsx
│   │   │   │   ├── initial-arrow.tsx
│   │   │   │   ├── canvas-controls.tsx
│   │   │   │   ├── canvas-minimap.tsx
│   │   │   │   └── context-menu.tsx
│   │   │   │
│   │   │   ├── editor/
│   │   │   │   ├── machine-settings.tsx
│   │   │   │   ├── state-editor.tsx
│   │   │   │   ├── alphabet-editor.tsx
│   │   │   │   ├── transition-editor.tsx
│   │   │   │   ├── transition-table.tsx
│   │   │   │   └── formal-definition.tsx
│   │   │   │
│   │   │   ├── simulation/
│   │   │   │   ├── index.tsx
│   │   │   │   ├── input-tape.tsx
│   │   │   │   ├── playback-controls.tsx
│   │   │   │   ├── execution-trace.tsx
│   │   │   │   ├── active-states.tsx
│   │   │   │   ├── computation-tree.tsx
│   │   │   │   ├── batch-testing.tsx
│   │   │   │   └── simulation-result.tsx
│   │   │   │
│   │   │   ├── validation/
│   │   │   │   ├── validation-panel.tsx
│   │   │   │   ├── validation-item.tsx
│   │   │   │   ├── validation-summary.tsx
│   │   │   │   └── fix-suggestion.tsx
│   │   │   │
│   │   │   └── dialogs/
│   │   │       ├── create-machine.tsx
│   │   │       ├── add-state.tsx
│   │   │       ├── add-transition.tsx
│   │   │       ├── import-machine.tsx
│   │   │       ├── export-machine.tsx
│   │   │       └── clear-machine.tsx
│   │   │
│   │   ├── converter/
│   │   ├── examples/
│   │   ├── learn/
│   │   └── projects/
│   │
│   ├── config/
│   │   ├── index.ts
│   │   ├── navigation.ts
│   │   ├── simulator.ts
│   │   ├── shortcuts.ts
│   │   └── limits.ts
│   │
│   ├── constants/
│   │   ├── automata.ts
│   │   ├── validation.ts
│   │   └── symbols.ts
│   │
│   ├── data/
│   │   ├── examples/
│   │   │   ├── dfa.ts
│   │   │   ├── nfa.ts
│   │   │   └── epsilon-nfa.ts
│   │   └── lessons/
│   │
│   ├── hooks/
│   │   ├── use-automaton.ts
│   │   ├── use-simulation.ts
│   │   ├── use-validation.ts
│   │   ├── use-history.ts
│   │   ├── use-auto-save.ts
│   │   ├── use-keyboard-shortcuts.ts
│   │   ├── use-export.ts
│   │   └── use-mobile.ts
│   │
│   ├── i18n/
│   │   ├── routing.ts
│   │   ├── request.ts
│   │   ├── navigation.ts
│   │   └── messages/
│   │       ├── en.json
│   │       └── bn.json
│   │
│   ├── lib/
│   │   ├── utils.ts
│   │   ├── db.ts
│   │   │
│   │   └── automata/
│   │       ├── index.ts
│   │       ├── engine/
│   │       │   ├── dfa.ts
│   │       │   ├── nfa.ts
│   │       │   ├── epsilon-nfa.ts
│   │       │   ├── epsilon-closure.ts
│   │       │   ├── transition-index.ts
│   │       │   ├── tokenize.ts
│   │       │   └── simulate.ts
│   │       │
│   │       ├── validation/
│   │       │   ├── index.ts
│   │       │   ├── schema.ts
│   │       │   ├── states.ts
│   │       │   ├── alphabet.ts
│   │       │   ├── transitions.ts
│   │       │   ├── determinism.ts
│   │       │   ├── completeness.ts
│   │       │   ├── reachability.ts
│   │       │   ├── input.ts
│   │       │   └── suggestions.ts
│   │       │
│   │       ├── algorithms/
│   │       │   ├── subset-construction.ts
│   │       │   ├── remove-epsilon.ts
│   │       │   ├── minimize-dfa.ts
│   │       │   ├── equivalence.ts
│   │       │   ├── complement.ts
│   │       │   ├── product.ts
│   │       │   ├── reachability.ts
│   │       │   └── shortest-word.ts
│   │       │
│   │       ├── analysis/
│   │       ├── serializers/
│   │       └── layout/
│   │
│   ├── providers/
│   │   ├── index.tsx
│   │   └── theme-provider.tsx
│   │
│   ├── stores/
│   │   ├── machine-store.ts
│   │   ├── simulation-store.ts
│   │   ├── editor-store.ts
│   │   ├── history-store.ts
│   │   └── preferences-store.ts
│   │
│   ├── styles/
│   │   ├── globals.css
│   │   └── canvas.css
│   │
│   ├── types/
│   │   ├── automata.ts
│   │   ├── simulation.ts
│   │   ├── validation.ts
│   │   ├── project.ts
│   │   └── index.ts
│   │
│   ├── utils/
│   │   ├── index.ts
│   │   ├── base-url.ts
│   │   ├── format.ts
│   │   ├── download.ts
│   │   └── clipboard.ts
│   │
│   ├── workers/
│   │   └── automata.worker.ts
│   │
│   └── proxy.ts
│
├── tests/
│   ├── unit/
│   ├── integration/
│   ├── fixtures/
│   └── e2e/
│
├── components.json
├── next.config.ts
├── tsconfig.json
├── eslint.config.mjs
├── postcss.config.mjs
├── vitest.config.ts
├── playwright.config.ts
├── package.json
├── bun.lock
├── AGENTS.md
├── PLAN.md
├── README.md
└── LICENSE
```

---

## 6. Application Routes

| Route | Purpose |
| --- | --- |
| `/en` | English homepage |
| `/bn` | Bangla homepage |
| `/[locale]/simulator` | Simulator workspace |
| `/[locale]/simulator/dfa` | DFA simulator |
| `/[locale]/simulator/nfa` | NFA simulator |
| `/[locale]/simulator/epsilon-nfa` | ε-NFA simulator |
| `/[locale]/examples` | Example machines |
| `/[locale]/examples/[slug]` | Individual example |
| `/[locale]/converter` | Automata conversion tools |
| `/[locale]/learn` | Learning resources |
| `/[locale]/learn/[slug]` | Individual lesson |
| `/[locale]/projects` | Locally saved projects |
| `/[locale]/playground` | Practice exercises |
| `/[locale]/about` | Project information |

Default locale should be English.

Redirect `/` to the user's saved language preference when available,
otherwise use `/en`.

Preserve the current machine and workspace when switching languages.

---

## 7. UI and Design System

### Design Philosophy

- Follow DevKit's clean developer-oriented visual language.
- Use a minimal, professional interface.
- Prioritize the simulator canvas.
- Support dark and light themes.
- Default to dark mode.
- Use subtle borders and neutral backgrounds.
- Avoid excessive gradients and decorative animations.
- Use consistent spacing and typography.
- Make mathematical notation easy to read.
- Support desktop, tablet, and mobile layouts.

### Typography

| Usage | Font |
| --- | --- |
| English UI and social preview | Onest |
| Bangla UI | Kalpurush |
| Code and Latin symbols | Geist Mono |
| Mathematical notation | Math-capable system fallback |

Provide a Bengali-capable fallback for state labels and input symbols
even when the interface language is English.

### Semantic Colors

| Element | Color |
| --- | --- |
| Default state | Zinc |
| Initial state | Blue |
| Accepting state | Emerald |
| Active state | Amber |
| Invalid state | Red |
| Selected state | Violet |
| ε-transition | Cyan |
| Unreachable state | Muted gray |

Always supplement colors with shapes, icons, text, or borders.

An accepting state must retain its double circle while active or selected.

### Simulator Layout

#### Header

- Finite logo
- Machine type selector
- Editable project name
- Save status
- Undo and redo
- Import and export
- Language switcher
- Theme switcher
- Settings

#### Left Sidebar

- Machine configuration
- Alphabet editor
- States list
- Transitions list
- Initial state selector
- Accepting states selector
- Example browser

#### Center Workspace

- Interactive graph canvas
- Floating toolbar
- Zoom controls
- Minimap
- Grid background
- State and transition context menus

#### Right Sidebar

Tabbed interface containing:

- Properties
- Validation
- Transition table
- Formal definition
- Analysis

#### Bottom Panel

- Input string
- Input tape
- Simulation controls
- Execution history
- Active states
- Result
- Batch testing

All panels should be collapsible.

Use resizable panels on desktop and drawers or sheets on mobile.

### Required shadcn/ui Components

- Button
- Input
- Textarea
- Select
- Checkbox
- Radio Group
- Switch
- Slider
- Tabs
- Card
- Dialog
- Alert Dialog
- Dropdown Menu
- Context Menu
- Command
- Tooltip
- Popover
- Sheet
- Drawer
- Table
- Badge
- Scroll Area
- Separator
- Accordion
- Resizable
- Skeleton
- Progress
- Sonner
- Sidebar

---

## 8. Supported Automata

### 8.1 Deterministic Finite Automaton — DFA

Formal definition:

M = (Q, Σ, δ, q₀, F)

Where:

- Q is a finite, non-empty set of states.
- Σ is the finite input alphabet.
- δ is the transition function Q × Σ → Q.
- q₀ ∈ Q is the initial state.
- F ⊆ Q is the set of accepting states.

Rules:

- Exactly one initial state.
- Zero or more accepting states.
- Exactly one destination for each state-symbol pair.
- No ε-transitions.
- Strict mode requires a complete transition function.

### 8.2 Nondeterministic Finite Automaton — NFA

Transition function:

δ: Q × Σ → P(Q)

Rules:

- Exactly one initial state under the chosen model.
- Zero or more accepting states.
- Multiple destinations per state-symbol pair are allowed.
- Missing transitions are allowed.
- Missing transitions produce an empty destination set.
- ε-transitions are disabled in standard NFA mode.

### 8.3 Epsilon NFA — ε-NFA

Transition function:

δ: Q × (Σ ∪ {ε}) → P(Q)

Rules:

- All standard NFA behavior is supported.
- ε-transitions are allowed.
- ε-transitions consume no input.
- Compute ε-closure before processing input.
- Compute ε-closure after every consumed symbol.
- Handle ε-cycles safely.

---

## 9. Core TypeScript Models

The automata engine must remain independent of React, Zustand,
the canvas renderer and translation libraries.

```ts
export type MachineType = "dfa" | "nfa" | "epsilon-nfa"

export type StateId = string
export type TransitionId = string
export type InputSymbol = string

export interface Position {
  x: number
  y: number
}

export interface AutomataState {
  id: StateId
  label: string
  position: Position
  isAccepting: boolean
}

export interface Transition {
  id: TransitionId
  from: StateId
  to: StateId
  symbol: InputSymbol | null
}

export interface Automaton {
  id: string
  name: string
  type: MachineType
  alphabet: InputSymbol[]
  states: AutomataState[]
  transitions: Transition[]
  initialStateId: StateId | null
}

export interface AutomatonProject {
  schemaVersion: 1
  machine: Automaton
  createdAt: string
  updatedAt: string
}
```

### Data Modeling Rules

- Use immutable IDs for states and transitions.
- State labels must be editable without breaking transitions.
- Store ε-transitions as `null`.
- Display `null` as `ε` in the interface.
- Keep a single source of truth for the initial state.
- Derive accepting states from `isAccepting`.
- Generate the transition table from machine data.
- Generate the formal definition from machine data.
- Keep viewport, selection, playback, and hover state separate.
- Do not store renderer-specific objects in the core model.
- Keep multiple symbols between the same nodes as separate
  logical transitions and group them visually.

---

## 10. Interactive Canvas

Use native SVG transitions and HTML states with Pointer Events.

### State Operations

- [x] Add state by double-clicking empty canvas.
- [x] Add state using a toolbar button.
- [x] Generate default labels such as q0, q1, q2.
- [x] Drag and reposition states.
- [x] Rename a state inline.
- [x] Set or change the initial state.
- [x] Toggle accepting status.
- [x] Duplicate a state.
- [x] Delete a state with its connected transitions.
- [x] Select multiple states.
- [x] Align and distribute selected states.
- [x] Apply automatic layout.

### Transition Operations

- [x] Drag from one state to another.
- [x] Create self-loops.
- [x] Create bidirectional transitions.
- [x] Add multiple symbols between states.
- [x] Support ε-transitions in ε-NFA mode.
- [x] Edit transition labels.
- [x] Delete individual transition symbols.
- [x] Group equivalent visual edges.
- [x] Prevent overlapping reverse-direction edges.
- [x] Highlight active transitions during simulation.
- [x] Display validation errors directly on edges.

### Canvas Features

- [x] Pan and zoom.
- [x] Zoom to fit.
- [x] Reset viewport.
- [x] Snap to grid.
- [x] Toggle grid.
- [x] Toggle minimap.
- [x] Lock canvas.
- [x] Fullscreen mode.
- [x] Undo and redo.
- [x] Copy and paste selected states.
- [x] Context menu.
- [x] Automatic layout.
- [x] Export diagram.

### Visual Representation

- Normal state uses a single circle.
- Accepting state uses a double circle.
- Initial state uses an incoming arrow.
- Initial and accepting states combine both visual indicators.
- Active states use a highlighted outline.
- Invalid states display an error indicator.
- Unreachable states use muted styling.

---

## 11. Advanced Validation Engine

Validation is one of the most important features of Finite.

Build a dedicated, framework-independent validation engine.

Validation must run after relevant machine changes and produce
structured diagnostics with localized messages and repair suggestions.

### 11.1 Validation Severity

| Severity | Behavior |
| --- | --- |
| Error | Blocks simulation or the affected operation |
| Warning | Allows execution with an explanation |
| Info | Provides educational information |
| Suggestion | Offers an optional improvement |

### 11.2 Validation Model

```ts
export type ValidationSeverity =
  | "error"
  | "warning"
  | "info"
  | "suggestion"

export interface ValidationIssue {
  id: string
  code: ValidationCode
  severity: ValidationSeverity
  messageKey: string
  descriptionKey?: string
  suggestionKey?: string

  params?: Record<string, string | number>

  stateIds?: string[]
  transitionIds?: string[]
  symbols?: string[]

  field?: string
  inputIndex?: number

  fix?: {
    action: string
    payload: Record<string, unknown>
  }
}

export interface ValidationResult {
  isValid: boolean
  errors: ValidationIssue[]
  warnings: ValidationIssue[]
  information: ValidationIssue[]
  suggestions: ValidationIssue[]
}
```

Define `ValidationCode` from a centralized registry of supported
diagnostic codes.

Never return hardcoded English or Bangla sentences from the engine.

### 11.3 State Validation

| Code | Validation | Severity |
| --- | --- | --- |
| ST001 | Machine has no states | Error |
| ST002 | Empty state label | Error |
| ST003 | Duplicate state label | Error |
| ST004 | Duplicate state ID | Error |
| ST005 | Missing initial state | Error |
| ST006 | Multiple initial states in imported data | Error |
| ST007 | Initial state does not exist | Error |
| ST008 | No accepting states | Warning |
| ST009 | Unreachable state | Warning |
| ST010 | State cannot reach an accepting state | Info |
| ST011 | Isolated state | Warning |
| ST012 | Excessively long state label | Warning |
| ST013 | Invalid state position | Error |

No accepting states is mathematically valid and represents an
empty language.

### 11.4 Alphabet Validation

| Code | Validation | Severity |
| --- | --- | --- |
| AL001 | Empty alphabet | Warning |
| AL002 | Duplicate alphabet symbol | Error |
| AL003 | Empty symbol | Error |
| AL004 | Reserved ε symbol in alphabet | Error |
| AL005 | Whitespace-only symbol in standard mode | Error |
| AL006 | Unicode-normalized duplicate symbol | Error |
| AL007 | Unused alphabet symbol | Info |
| AL008 | Ambiguous token boundaries | Warning |
| AL009 | Unsupported control character | Error |

Treat an empty alphabet as an explicitly supported edge case.

A machine with an empty alphabet can only receive the empty word.

### 11.5 Transition Validation

| Code | Validation | Severity |
| --- | --- | --- |
| TR001 | Source state does not exist | Error |
| TR002 | Destination state does not exist | Error |
| TR003 | Symbol is outside the alphabet | Error |
| TR004 | Duplicate transition triple | Warning |
| TR005 | Missing transition label | Error |
| TR006 | ε-transition in DFA | Error |
| TR007 | ε-transition in standard NFA | Error |
| TR008 | Multiple DFA destinations for one symbol | Error |
| TR009 | Missing DFA transition in strict mode | Error |
| TR010 | Duplicate transition ID | Error |
| TR011 | ε-cycle detected | Info |

An ε-cycle is valid. The engine must prevent infinite traversal
using visited sets.

### 11.6 DFA-Specific Validation

For every state q ∈ Q and every symbol a ∈ Σ:

- Collect all distinct destinations for δ(q, a).
- Zero destinations means the DFA is incomplete.
- One destination means the transition is deterministic.
- More than one destination means a determinism conflict.

Support two validation modes.

#### Strict DFA Mode

- Require every state-symbol pair to have exactly one destination.
- Block simulation when the machine is incomplete.
- Offer automatic completion using a sink state.

#### Partial DFA Mode

- Allow missing transitions with warnings.
- Treat missing transitions as rejection through an implicit sink.
- Clearly indicate partial DFA semantics.
- Require explicit completion before algorithms that need a total DFA.

### 11.7 NFA-Specific Validation

- Allow multiple destinations for a symbol.
- Allow missing transitions.
- Deduplicate repeated identical transitions.
- Reject ε-transitions in standard NFA mode.
- Suggest switching to ε-NFA when appropriate.

### 11.8 Graph Analysis

Implement:

- Forward reachability from the initial state.
- Reverse reachability from accepting states.
- Unreachable state detection.
- Nonproductive state detection.
- Sink state detection.
- Isolated state detection.
- Strongly connected component detection.
- ε-cycle detection.
- Empty-language detection.
- Shortest accepted word discovery.
- Finite versus infinite language analysis.

For infinite-language detection, look for a reachable productive
cycle that consumes at least one input symbol.

A cycle consisting exclusively of ε-transitions does not establish
an infinite language.

### 11.9 Input String Validation

| Code | Validation | Severity |
| --- | --- | --- |
| IN001 | Symbol outside alphabet | Error |
| IN002 | Input exceeds configured limit | Error |
| IN003 | Ambiguous tokenization | Error |
| IN004 | Invalid token delimiter | Error |
| IN005 | Literal ε in ordinary input | Error |
| IN006 | Invalid Unicode input | Error |

Requirements:

- Support the empty string.
- Provide a dedicated ε button for empty input.
- Show the exact invalid symbol and its position.
- Highlight invalid input tokens.
- Support Bangla symbols and digits.
- Preserve meaningful whitespace in explicit token mode.
- Never silently remove invalid characters.

### 11.10 Import Validation

Validate imported projects before changing the current workspace.

- JSON syntax.
- Schema version.
- Required fields.
- Machine type.
- State and transition IDs.
- Referential integrity.
- Position values.
- Alphabet entries.
- Transition values.
- File size.
- Maximum machine size.

Reject unsafe or structurally invalid imports.

Allow structurally sound but mathematically incomplete machines to
open as drafts with diagnostics.

### 11.11 Validation User Experience

Each diagnostic should include:

- Severity icon.
- Stable error code.
- Short title.
- Detailed explanation.
- Affected states and symbols.
- Mathematical reason.
- Suggested solution.
- Focus-on-canvas action.
- Optional quick-fix action.

Example:

**DFA transition conflict — TR008**

State q0 has two destinations for input 1.

- δ(q0, 1) → q1
- δ(q0, 1) → q2

A DFA requires exactly one destination for each state-symbol pair.

Suggested actions:

- Remove one transition.
- Change a transition symbol.
- Switch the machine type to NFA.

### 11.12 Automatic Repair

Provide previewable, undoable repair actions.

- Add a missing symbol to the alphabet.
- Remove duplicate transitions.
- Generate missing DFA transitions using a sink state.
- Rename duplicate state labels.
- Remove unreachable states.
- Switch machine type.
- Repair invalid visual positions.

Never silently resolve a nondeterministic conflict by choosing an
arbitrary destination.

Require confirmation for repairs that may change the accepted language.

---

## 12. Simulation Engine

### 12.1 Simulation Modes

- Instant execution.
- Step-by-step execution.
- Automatic playback.
- Pause and resume.
- Previous step.
- Restart.
- Run until completion.
- Batch execution.

### 12.2 Simulation Types

```ts
export type SimulationStatus =
  | "idle"
  | "ready"
  | "running"
  | "paused"
  | "accepted"
  | "rejected"
  | "invalid"
  | "cancelled"
  | "limit-exceeded"

export interface SimulationStep {
  index: number
  symbol: string | null
  inputPosition: number

  previousStates: string[]
  currentStates: string[]

  transitionIds: string[]
  epsilonTransitionIds: string[]

  remainingInput: string[]
  explanationKey: string
}

export interface SimulationResult {
  status: SimulationStatus
  accepted: boolean | null
  steps: SimulationStep[]
  finalStates: string[]
  consumedSymbols: number
  executionTime: number
}
```

Use `accepted: null` when execution is invalid, cancelled, or
inconclusive due to resource limits.

### 12.3 DFA Execution

1. Validate the machine.
2. Validate and tokenize the input.
3. Start at q₀.
4. Record the initial configuration.
5. Read the next input symbol.
6. Find the corresponding destination.
7. Update the active state.
8. Record the execution step.
9. Repeat until all symbols are consumed.
10. Accept if the final state belongs to F.
11. Otherwise reject.

### 12.4 NFA Execution

1. Initialize the active state set with q₀.
2. For each input symbol, find all reachable destinations.
3. Combine destinations using a set.
4. Remove duplicates.
5. Record all traversed transitions.
6. Reject early if the active set becomes empty.
7. Accept after consuming the full input if any active state
   belongs to F.

Do not enumerate every possible path during ordinary simulation.

### 12.5 ε-NFA Execution

```text
current = epsilonClosure({initialState})

for each symbol in input:
    destinations = move(current, symbol)
    current = epsilonClosure(destinations)

accept if current intersects acceptingStates
```

Implement ε-closure using an iterative stack or queue and a visited set.

Handle:

- ε self-loops.
- ε cycles.
- Nested ε-transitions.
- Empty input.
- Multiple accepting paths.
- Multiple concurrent active states.

### 12.6 Input Tape

Display:

- Consumed symbols.
- Current symbol.
- Remaining symbols.
- Current input position.
- Active state set.
- Total input length.

Provide playback speeds:

- 0.25×
- 0.5×
- 1×
- 1.5×
- 2×
- 4×
- Instant

### 12.7 Execution Trace

Example for a DFA accepting binary strings ending in `1`.

Input: `101`

| Step | Current State | Symbol | Next State | Remaining |
| --- | --- | --- | --- | --- |
| 0 | q0 | — | q0 | 101 |
| 1 | q0 | 1 | q1 | 01 |
| 2 | q1 | 0 | q0 | 1 |
| 3 | q0 | 1 | q1 | ε |

Result: Accepted.

Clicking any execution row should restore its visual configuration.

### 12.8 NFA Computation Tree

Provide an optional expandable computation tree.

- Display branching paths.
- Highlight accepting paths.
- Identify failed branches.
- Show ε-transitions separately.
- Merge equivalent configurations when appropriate.
- Detect repeated configurations.
- Limit expanded nodes to protect browser performance.
- Clearly indicate truncated visualizations.

The computation tree must never determine the final acceptance result.
Use the active-state-set engine for correctness.

---

## 13. Transition Table Editor

Provide a fully editable transition table synchronized with the canvas.

Example:

| State | 0 | 1 |
| --- | --- | --- |
| → q0 | q0 | q1 |
| * q1 | q0 | q1 |

Indicators:

- `→` represents the initial state.
- `*` represents an accepting state.
- `∅` represents an empty destination set.
- `ε` represents an epsilon transition.

Features:

- [x] Edit transition destinations.
- [x] Add and remove states.
- [x] Add and remove alphabet symbols.
- [x] Select multiple destinations for NFA.
- [x] Show ε column for ε-NFA.
- [x] Highlight missing DFA transitions.
- [x] Highlight deterministic conflicts.
- [x] Highlight active simulation cells.
- [x] Copy as Markdown.
- [x] Export as CSV.
- [x] Navigate using the keyboard.

Changes made through the table must immediately update the canvas,
validation panel, and formal definition.

---

## 14. Formal Definition Panel

Automatically generate the mathematical representation of the machine.

Example:

```text
M = (Q, Σ, δ, q₀, F)

Q  = {q0, q1}
Σ  = {0, 1}
q₀ = q0
F  = {q1}

δ(q0, 0) = q0
δ(q0, 1) = q1
δ(q1, 0) = q0
δ(q1, 1) = q1
```

Features:

- Live updates.
- Mathematical notation.
- Copy as plain text.
- Copy as LaTeX.
- Copy as Markdown.
- Export transition function.
- Explain each element of the five-tuple.
- Highlight undefined or conflicting transitions.

Never fabricate a valid transition function for an invalid draft.

---

## 15. Batch String Testing

Allow users to test multiple strings against one machine.

### Input Methods

- Multiline text.
- CSV import.
- JSON import.
- Manually added rows.
- Automatically generated test strings.

### Results

| Input | Expected | Actual | Status |
| --- | --- | --- | --- |
| 101 | Accepted | Accepted | Pass |
| 100 | Rejected | Rejected | Pass |
| 111 | Accepted | Accepted | Pass |
| ε | Rejected | Rejected | Pass |
| 102 | — | Invalid input | Invalid |

Features:

- Expected acceptance values.
- Pass and fail statistics.
- Accepted and rejected counts.
- Invalid input count.
- Filter results.
- Sort results.
- Run individual failed cases.
- Export results as CSV or JSON.
- Copy results.
- Cancel long-running tests.

Use an explicit empty-string entry so accidental blank lines do not
silently generate test cases.

---

## 16. Internationalization — English and Bangla

Use `next-intl`.

### Supported Locales

| Locale | Language | Direction |
| --- | --- | --- |
| en | English | LTR |
| bn | বাংলা | LTR |

### Requirements

- Translate all user-facing interface text.
- Translate validation errors and repair suggestions.
- Translate simulation explanations.
- Translate tooltips and keyboard shortcut descriptions.
- Translate onboarding, examples, and learning resources.
- Translate accessibility labels.
- Generate localized page metadata.
- Persist the language preference.
- Preserve the current route during language changes.
- Preserve unsaved work during language changes.
- Set the correct HTML `lang` attribute.
- Support locale-aware number formatting.
- Keep machine IDs, state labels, and input symbols unchanged.

### Translation Structure

```text
src/i18n/messages/
├── en.json
└── bn.json
```

Translation namespaces:

```text
Common
Navigation
Home
Simulator
Canvas
States
Transitions
Alphabet
Simulation
Validation
Analysis
Converter
Examples
Learn
Projects
Dialogs
Settings
Shortcuts
Errors
Metadata
```

### English Example

```json
{
  "Common": {
    "save": "Save",
    "cancel": "Cancel",
    "delete": "Delete",
    "reset": "Reset"
  },
  "Simulator": {
    "title": "Finite Automata Simulator",
    "addState": "Add state",
    "addTransition": "Add transition",
    "initialState": "Initial state",
    "acceptingState": "Accepting state",
    "alphabet": "Input alphabet",
    "run": "Run simulation"
  },
  "Simulation": {
    "accepted": "Accepted",
    "rejected": "Rejected",
    "currentState": "Current state",
    "remainingInput": "Remaining input",
    "emptyString": "Empty string"
  },
  "Validation": {
    "missingInitialState": "No initial state is selected.",
    "duplicateState": "A state named {state} already exists.",
    "invalidSymbol": "The symbol {symbol} is not in the alphabet.",
    "missingTransition": "State {state} has no transition for {symbol}.",
    "dfaConflict": "State {state} has multiple destinations for {symbol}.",
    "unreachableState": "State {state} cannot be reached from the initial state."
  }
}
```

### Bangla Example

```json
{
  "Common": {
    "save": "সংরক্ষণ করুন",
    "cancel": "বাতিল করুন",
    "delete": "মুছে ফেলুন",
    "reset": "আগের মতো করুন"
  },
  "Simulator": {
    "title": "সসীম অটোমাটা সিমুলেটর",
    "addState": "অবস্থা যোগ করুন",
    "addTransition": "স্থানান্তর যোগ করুন",
    "initialState": "শুরুর অবস্থা",
    "acceptingState": "গ্রহণকারী অবস্থা",
    "alphabet": "ইনপুট বর্ণমালা",
    "run": "সিমুলেশন চালান"
  },
  "Simulation": {
    "accepted": "গৃহীত",
    "rejected": "বর্জিত",
    "currentState": "বর্তমান অবস্থা",
    "remainingInput": "অবশিষ্ট ইনপুট",
    "emptyString": "খালি স্ট্রিং"
  },
  "Validation": {
    "missingInitialState": "কোনো শুরুর অবস্থা বেছে নেওয়া হয়নি।",
    "duplicateState": "{state} নামে একটি অবস্থা আগেই আছে।",
    "invalidSymbol": "{symbol} প্রতীকটি ইনপুট বর্ণমালায় নেই।",
    "missingTransition": "{state} থেকে {symbol}-এর জন্য কোনো স্থানান্তর নেই।",
    "dfaConflict": "{state} থেকে {symbol}-এর জন্য একাধিক গন্তব্য আছে।",
    "unreachableState": "শুরুর অবস্থা থেকে {state}-এ পৌঁছানো যায় না।"
  }
}
```

### Terminology Guidelines

Use native Bangla terms. Keep an English loanword only where it is the
established word and no clear Bangla term exists (ইনপুট, স্ট্রিং, টোকেন,
সিমুলেটর, সিমুলেশন). Keep Finite as the wordmark and use ফাইনাইট in Bangla titles.

| English | Bangla |
| --- | --- |
| State | অবস্থা |
| Start State | শুরুর অবস্থা |
| Accepting State | গ্রহণকারী অবস্থা |
| Transition | স্থানান্তর |
| Transition Function | স্থানান্তর ফাংশন |
| Transition Table | স্থানান্তর সারণি |
| Alphabet | বর্ণমালা |
| Symbol | প্রতীক |
| Input String | ইনপুট স্ট্রিং |
| Empty String | খালি স্ট্রিং |
| Accepted | গৃহীত |
| Rejected | বর্জিত |
| Simulation | সিমুলেশন |
| Validation | যাচাই |
| Unreachable State | পৌঁছানো যায় না এমন অবস্থা |
| Project | প্রকল্প |
| Double circle | জোড়া বৃত্ত |
| Deterministic | নির্ধারণবাদী |
| Nondeterministic | অনির্ধারণবাদী |

Write state names and input symbols exactly as the user typed them
(q₀, 0, 1). Use Bangla digits only for counts and numbers in prose.

Keep standard abbreviations DFA, NFA, ε-NFA, and mathematical
notation unchanged.

### Bangla Input Support

The simulator must also support machines whose input alphabet
contains Bangla symbols.

Examples:

```text
Σ = {ক, খ}
Input = কখকখ

Σ = {০, ১}
Input = ১০১০১

Σ = {কা, কি}
Input = কাকি
```

Implementation requirements:

- Normalize symbols and input consistently using Unicode NFC.
- Use grapheme-aware segmentation for character mode.
- Support explicit token arrays for multi-character symbols.
- Handle Bangla vowel signs and combining characters.
- Avoid splitting user-visible characters using `split("")`.
- Avoid running validation during unfinished IME composition.
- Never automatically convert বাংলা digits into English digits.

Interface language and automaton input language are independent.

### Translation Quality Gates

- Both locales must have identical translation keys.
- ICU interpolation parameters must match.
- Missing translations must fail CI.
- Test both languages in dark and light themes.
- Verify Bangla text wrapping and font rendering.
- Review Bangla educational content with a fluent speaker.

---

## 17. Automata Conversion and Algorithms

### 17.1 NFA to DFA

Implement subset construction.

- Calculate reachable subsets.
- Generate deterministic states.
- Display the subset mapping.
- Include the empty subset when required for completion.
- Generate the resulting transition table.
- Mark subsets containing accepting states as accepting.
- Explain each construction step.

Example:

| DFA State | NFA State Set |
| --- | --- |
| A | {q0} |
| B | {q0, q1} |
| C | {q1, q2} |
| D | ∅ |

### 17.2 ε-NFA to NFA

- Calculate ε-closure for each state.
- Generate equivalent non-epsilon transitions.
- Update accepting states using closure membership.
- Remove ε-transitions.
- Display the closure table.
- Preserve empty-string acceptance.

Use:

δ'(q, a) = ε-closure(move(ε-closure({q}), a))

### 17.3 ε-NFA to DFA

- Start with the ε-closure of the initial state.
- Apply subset construction.
- Compute ε-closure after each move.
- Visualize intermediate subsets.

### 17.4 DFA Minimization

Implement partition refinement using Hopcroft's algorithm.

- Validate determinism.
- Complete the DFA when necessary.
- Remove unreachable states.
- Create initial accepting and non-accepting partitions.
- Refine partitions until stable.
- Merge equivalent states.
- Show old-to-new state mapping.
- Display before and after state counts.

Provide a step-by-step educational partition view.

### 17.5 DFA Equivalence

Compare two automata.

- Normalize both machines to complete DFAs over a common alphabet.
- Build reachable pairs of states.
- Detect acceptance mismatches.
- Use breadth-first search to find a shortest distinguishing word.
- Display the counterexample and both execution traces.

Example:

```text
Equivalent: No

Counterexample: 101

Machine A: Accepted
Machine B: Rejected
```

### 17.6 Additional Language Operations

- Union.
- Intersection.
- Complement.
- Difference.
- Symmetric difference.
- Concatenation.
- Kleene star.
- Language emptiness.
- Language inclusion.
- Shortest accepted string.

Show the alphabet assumptions for every operation.

Complement requires a complete DFA over the selected alphabet.

### 17.7 Future Algorithms

- Regular expression to ε-NFA using Thompson's construction.
- Finite automata to regular expression using state elimination.
- Arden's theorem walkthrough.
- Right-linear grammar conversion.
- Left-linear grammar conversion.

---

## 18. Examples Library

Provide ready-to-run machines with bilingual explanations.

### Beginner DFA Examples

- Accept binary strings ending in 1.
- Accept binary strings ending in 01.
- Accept strings containing an even number of 0s.
- Accept strings containing an odd number of 1s.
- Accept strings containing substring 101.
- Accept strings starting with 0.
- Accept strings with length divisible by 3.
- Accept strings containing no consecutive 1s.
- Accept exactly two occurrences of 0.
- Accept binary numbers divisible by 3.

### NFA Examples

- Strings ending in 01.
- Strings containing substring ab.
- Strings containing either ab or ba.
- Strings whose third symbol from the end is 1.
- Strings starting or ending with a.

### ε-NFA Examples

- Language a*b*.
- Language (a|b)*.
- Language ab|cd.
- Optional prefix.
- Empty-string acceptance.
- ε-cycle demonstration.

### Bangla Examples

- Strings over {ক, খ} ending in ক.
- Strings containing an even number of ক.
- বাংলা binary strings ending in ১.
- Strings containing the substring কখ.
- Strings over {০, ১} with an odd number of ১.

### Example Data Model

```ts
export interface AutomataExample {
  id: string
  slug: string
  type: MachineType
  difficulty: "beginner" | "intermediate" | "advanced"

  titleKey: string
  descriptionKey: string
  explanationKey: string

  machine: Automaton

  testCases: {
    input: string[]
    expected: boolean
  }[]
}
```

Every example must include passing and failing test cases.

---

## 19. Educational Features

### Learning Center

Provide bilingual lessons covering:

1. Introduction to finite automata.
2. Alphabets, symbols, and strings.
3. States and transitions.
4. DFA.
5. NFA.
6. ε-NFA.
7. ε-closure.
8. Transition tables.
9. Extended transition functions.
10. NFA to DFA conversion.
11. DFA minimization.
12. Regular languages.
13. Automata equivalence.
14. Closure properties.

Each lesson should include:

- Definition.
- Mathematical notation.
- Visual example.
- Interactive machine.
- Step-by-step explanation.
- Common mistakes.
- Practice problems.
- Open in simulator action.

### Practice Playground

Allow users to solve automata construction problems.

Example:

> Construct a DFA over Σ = {0, 1} that accepts every string
> ending in 01.

Features:

- Difficulty levels.
- Hints.
- Sample test cases.
- Hidden test cases.
- Solution explanations.
- Counterexample generation.
- Progress tracking.

Use exact language equivalence against a reference machine where
available.

Passing a finite collection of tests alone must not be presented as
proof of language equivalence.

---

## 20. Project Persistence

Use IndexedDB through Dexie.

### Features

- Create project.
- Rename project.
- Duplicate project.
- Delete project.
- Favorite project.
- Recent projects.
- Automatic saving.
- Manual saving.
- Restore previous workspace.
- Recover unsaved drafts.
- Export project backups.
- Versioned schema migrations.

### Auto-Save Rules

- Save after a short debounce.
- Persist semantic and layout changes.
- Avoid saving every animation frame.
- Display saving, saved, and failed states.
- Preserve invalid drafts.
- Detect storage failures.
- Provide recovery and export options.
- Handle concurrent tab edits without silently overwriting work.

Use localStorage only for lightweight preferences.

---

## 21. Import and Export

### Supported Export Formats

| Format | Purpose |
| --- | --- |
| JSON | Complete editable project |
| PNG | Diagram image |
| SVG | Vector diagram |
| PDF | Printable report |
| CSV | Transition table and test results |
| Markdown | Documentation |
| LaTeX | Academic assignments |
| DOT | Graphviz compatibility |

### JSON Project Example

```json
{
  "schemaVersion": 1,
  "machine": {
    "id": "machine-1",
    "name": "Ends with 1",
    "type": "dfa",
    "alphabet": ["0", "1"],
    "initialStateId": "s0",
    "states": [
      {
        "id": "s0",
        "label": "q0",
        "position": { "x": 100, "y": 150 },
        "isAccepting": false
      },
      {
        "id": "s1",
        "label": "q1",
        "position": { "x": 350, "y": 150 },
        "isAccepting": true
      }
    ],
    "transitions": [
      {
        "id": "t0",
        "from": "s0",
        "to": "s0",
        "symbol": "0"
      },
      {
        "id": "t1",
        "from": "s0",
        "to": "s1",
        "symbol": "1"
      },
      {
        "id": "t2",
        "from": "s1",
        "to": "s0",
        "symbol": "0"
      },
      {
        "id": "t3",
        "from": "s1",
        "to": "s1",
        "symbol": "1"
      }
    ]
  },
  "createdAt": "2026-01-01T00:00:00.000Z",
  "updatedAt": "2026-01-01T00:00:00.000Z"
}
```

### Shareable Links

- Serialize small machine snapshots.
- Compress the serialized payload.
- Store the payload in the URL fragment.
- Validate shared data before loading.
- Warn users that shared links contain machine data.
- Provide JSON download for machines exceeding URL size limits.
- Avoid including private project history in shared snapshots.

---

## 22. Keyboard Shortcuts

| Shortcut | Action |
| --- | --- |
| Ctrl/Cmd + K | Command palette |
| Ctrl/Cmd + S | Save project |
| Ctrl/Cmd + Z | Undo |
| Ctrl/Cmd + Shift + Z | Redo |
| Ctrl/Cmd + C | Copy selection |
| Ctrl/Cmd + V | Paste selection |
| Ctrl/Cmd + D | Duplicate selection |
| Delete / Backspace | Delete selection |
| Escape | Cancel current action |
| Space | Play or pause simulation |
| Arrow Right | Next step |
| Arrow Left | Previous step |
| R | Reset simulation |
| S | Add state |
| T | Add transition |
| F | Fit canvas |
| A | Toggle accepting state |
| I | Set initial state |
| ? | Show shortcuts |

Disable canvas shortcuts while users are typing, composing text,
or interacting with a dialog.

Scope browser shortcut overrides to the active editor.

---

## 23. State Management Architecture

Use Zustand with separate stores.

### Machine Store

- Machine type.
- Machine name.
- States.
- Alphabet.
- Transitions.
- Initial state.
- Machine revision.
- State and transition actions.

### Simulation Store

- Input tokens.
- Execution status.
- Current step.
- Active states.
- Execution trace.
- Playback speed.
- Simulation result.

### Editor Store

- Selected states.
- Selected transitions.
- Active tool.
- Viewport.
- Open panels.
- Dialog state.
- Grid preferences.

### History Store

- Undo stack.
- Redo stack.
- Grouped transactions.
- Configurable history limit.

### Preferences Store

- Theme.
- Locale preference.
- Simulation speed.
- Validation mode.
- Canvas preferences.
- Accessibility preferences.

### Synchronization Rules

- The machine store is the authoritative machine model.
- Canvas and table views derive from the same model.
- Validation is derived from the current machine revision.
- Semantic changes invalidate previous simulation results.
- Moving a state does not invalidate simulation results.
- Undoing a semantic edit triggers validation again.
- Dragging a state creates one history transaction.
- Algorithm results are applied only if their source revision
  is still current.

---

## 24. Performance and Resource Management

### Initial Configurable Limits

These are starting safeguards to be adjusted after benchmarking.

| Resource | Proposed Limit |
| --- | --- |
| Interactive states | 500 |
| Transitions | 5,000 |
| Alphabet symbols | 256 |
| Input tokens | 10,000 |
| Batch test cases | 1,000 |
| Imported JSON | 5 MB |
| Undo history | 100 transactions |
| Expanded computation tree nodes | 2,000 |
| Generated DFA subsets | 5,000 |

### Optimization Requirements

- Use indexed transition lookup.
- Use Set and Map for machine algorithms.
- Avoid repeated full transition scans per input symbol.
- Memoize derived graph data.
- Use granular Zustand selectors.
- Avoid full canvas re-renders during playback.
- Lazy-load heavy export libraries.
- Run expensive algorithms in Web Workers.
- Support cancellation for long operations.
- Virtualize large tables and execution histories.
- Store compact trace deltas for large inputs.
- Cache ε-closures for unchanged machines.
- Skip semantic validation during position-only changes.

When a resource limit is reached, report an inconclusive result.
Never misclassify a machine or input because a computation was stopped.

---

## 25. Accessibility

- Target WCAG 2.2 AA.
- Provide keyboard-accessible state and transition editing.
- Make every essential canvas operation available in the table editor.
- Provide meaningful ARIA labels.
- Announce simulation results through live regions.
- Support reduced motion.
- Maintain visible focus indicators.
- Support browser zoom.
- Avoid color-only status indicators.
- Support screen-reader-friendly transition tables.
- Ensure sufficient contrast in both themes.
- Provide localized accessibility labels.
- Test Bengali text at increased font sizes.

---

## 26. Privacy and Security

- Execute automata algorithms locally.
- Do not upload machine data by default.
- Do not require user registration.
- Validate all imported JSON using Zod.
- Never execute imported content.
- Render state labels as plain text.
- Escape exported DOT, SVG, Markdown, and LaTeX values.
- Protect CSV exports against spreadsheet formula injection.
- Limit imported file sizes and computational workloads.
- Allow users to delete all locally stored projects.
- Avoid sending input strings or machine data to analytics.
- Keep optional analytics separate from simulator functionality.

---

## 27. SEO and Metadata

Follow DevKit's centralized configuration approach.

```ts
const title = "Finite"

export const Config = {
  title,
  slogan: "Build. Visualize. Simulate.",
  description:
    "An interactive DFA, NFA and epsilon-NFA simulator with advanced validation, step-by-step visualization and bilingual learning resources.",
  author: {
    name: "Toufiq Hasan Kiron",
    url: "https://github.com/kiron0",
  },
  social: {
    github: "https://github.com/kiron0/finite",
  },
  defaultLocale: "en",
  locales: ["en", "bn"],
}
```

Use translation keys for localized metadata and display copy.

### SEO Requirements

- Localized titles and descriptions.
- Canonical URLs.
- Alternate language links.
- Open Graph metadata.
- Twitter cards.
- Dynamic sitemap.
- robots.txt.
- Web application manifest.
- Structured data for educational content.
- Indexable public examples and lessons.
- Exclude private local project views from indexing.

### Target Keywords

- DFA simulator.
- NFA simulator.
- Epsilon NFA simulator.
- Finite automata simulator.
- DFA minimization.
- NFA to DFA converter.
- Transition table generator.
- Theory of Computation.
- Automata simulator online.
- অটোমাটা সিমুলেটর।
- ডিএফএ সিমুলেটর।
- এনএফএ সিমুলেটর।
- থিওরি অফ কম্পিউটেশন।

---

## 28. Testing Strategy

### Unit Tests

Test all algorithmic and validation modules independently.

#### DFA

- [x] Accept valid strings.
- [x] Reject invalid-language strings.
- [x] Accept empty input when the initial state is accepting.
- [x] Reject empty input when the initial state is non-accepting.
- [x] Detect missing transitions.
- [x] Detect conflicting transitions.
- [x] Detect ε-transitions.
- [x] Verify partial DFA behavior.

#### NFA

- [x] Support multiple destinations.
- [x] Accept when at least one path accepts.
- [x] Reject when all paths fail.
- [x] Handle missing transitions.
- [x] Deduplicate active states.

#### ε-NFA

- [x] Compute initial ε-closure.
- [x] Compute ε-closure after transitions.
- [x] Handle ε self-loops.
- [x] Handle ε-cycles.
- [x] Accept empty input through ε-transitions.
- [x] Avoid infinite traversal.

#### Validation

- [x] Duplicate state IDs.
- [x] Duplicate state labels.
- [x] Missing initial state.
- [x] Invalid transition references.
- [x] Invalid symbols.
- [x] Unreachable states.
- [x] Nonproductive states.
- [x] Empty accepting set.
- [x] Incomplete DFA.
- [x] Conflicting DFA transitions.

#### Internationalization

- [x] English and Bangla key parity.
- [x] Interpolation parameter parity.
- [x] Bangla input symbols.
- [x] Bangla digits.
- [x] Combining characters.
- [x] Language switching during simulation.
- [x] Language switching with unsaved changes.

### Property-Based Testing

Verify the following mathematical properties across generated machines.

- An NFA and its converted DFA accept the same tested words.
- A DFA and its minimized DFA accept the same tested words.
- Removing ε-transitions preserves language behavior.
- Complementing a complete DFA twice preserves its language.
- Serializing and importing a machine preserves its behavior.
- A machine is equivalent to itself.
- ε-closure is idempotent.
- DFA minimization does not increase the number of states of a
  complete reachable DFA.
- Reported equivalence counterexamples actually distinguish
  the two machines.

Combine generated word testing with exact equivalence checks where
applicable.

### End-to-End Testing

Use Playwright.

- [x] Create a DFA from scratch.
- [x] Create an NFA from scratch.
- [x] Add and remove transitions.
- [x] Fix a DFA conflict.
- [x] Run step-by-step simulation.
- [x] Perform batch testing.
- [x] Convert an NFA to a DFA.
- [x] Minimize a DFA.
- [x] Save and reload a project.
- [x] Import and export JSON.
- [x] Switch between English and Bangla.
- [x] Switch themes.
- [x] Use the mobile editor.
- [x] Complete the workflow using keyboard controls.

### Coverage Targets

- Automata engine: 95% or higher.
- Validation engine: 95% or higher.
- Conversion algorithms: 90% or higher.
- Shared utilities: 85% or higher.

Prioritize meaningful branch coverage and mathematical correctness.

---

## 29. Development Scripts

Follow DevKit's Bun-based workflow.

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint .",
    "typecheck": "tsc --noEmit",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:coverage": "vitest run --coverage",
    "test:e2e": "playwright test",
    "format": "prettier --write \"**/*.{ts,tsx,js,json,css,md}\"",
    "format:check": "prettier --check \"**/*.{ts,tsx,js,json,css,md}\"",
    "check": "bun run lint && bun run typecheck && bun run test",
    "deploy": "bun run build && vercel --prod"
  }
}
```

Install the corresponding coverage provider and deployment CLI when
enabling those scripts.

---

## 30. Implementation Roadmap

### Phase 1 — Project Foundation

- [x] Initialize Next.js with TypeScript.
- [x] Configure Bun.
- [x] Configure strict TypeScript.
- [x] Configure Tailwind CSS.
- [x] Initialize shadcn/ui.
- [x] Match DevKit's styling conventions.
- [x] Configure Onest and Geist Mono.
- [x] Configure Kalpurush for Bengali text.
- [x] Configure next-themes.
- [x] Configure next-intl.
- [x] Implement locale routing.
- [x] Create shared providers.
- [x] Create reusable components.
- [x] Configure ESLint and Prettier.
- [x] Configure Vitest.
- [x] Configure CI checks.

Deliverable: A working bilingual application shell.

### Phase 2 — Automata Engine

- [x] Define machine types.
- [x] Define project schemas.
- [x] Implement tokenization.
- [x] Implement transition indexing.
- [x] Implement DFA execution.
- [x] Implement NFA execution.
- [x] Implement ε-closure.
- [x] Implement ε-NFA execution.
- [x] Implement execution traces.
- [x] Add algorithm unit tests.

Deliverable: A tested simulation engine independent of the UI.

### Phase 3 — Advanced Validation

- [x] Implement validation registry.
- [x] Implement structural validation.
- [x] Implement alphabet validation.
- [x] Implement transition validation.
- [x] Implement determinism validation.
- [x] Implement completeness validation.
- [x] Implement reachability analysis.
- [x] Implement input validation.
- [x] Implement repair actions.
- [x] Translate every diagnostic.
- [x] Add validation test fixtures.

Deliverable: A bilingual validation engine with actionable diagnostics.

### Phase 4 — Interactive Editor

- [x] Build the simulator workspace.
- [x] Implement the interactive SVG canvas.
- [x] Create custom state nodes.
- [x] Create custom transition edges.
- [x] Implement self-loops.
- [x] Implement state management.
- [x] Implement state and transition editing.
- [x] Implement alphabet editing.
- [x] Implement history.
- [x] Implement keyboard shortcuts.
- [x] Connect live validation.
- [x] Implement mobile editing.

Deliverable: A functional visual automata editor.

### Phase 5 — Simulation Experience

- [x] Build the input tape.
- [x] Build playback controls.
- [x] Implement state highlighting.
- [x] Implement transition highlighting.
- [x] Implement previous and next steps.
- [x] Implement playback speed.
- [x] Implement execution history.
- [x] Implement result explanations.
- [x] Implement batch testing.
- [x] Implement NFA computation tree.

Deliverable: Complete interactive DFA, NFA, and ε-NFA simulation.

### Phase 6 — Tables and Persistence

- [x] Implement editable transition table.
- [x] Implement formal definition panel.
- [x] Implement IndexedDB persistence.
- [x] Implement auto-save.
- [x] Implement project management.
- [x] Implement JSON import and export.
- [x] Implement image export.
- [x] Implement CSV and Markdown export.
- [x] Implement shareable snapshots.

Deliverable: A usable first public release.

### Phase 7 — Conversion and Analysis

- [x] Implement subset construction.
- [x] Implement ε-transition removal.
- [x] Implement DFA minimization.
- [x] Implement language equivalence.
- [x] Implement shortest counterexamples.
- [x] Implement language operations.
- [x] Implement algorithm walkthroughs.
- [x] Add Web Worker execution.
- [x] Add property-based tests.

Deliverable: Advanced automata analysis and conversion tools.

### Phase 8 — Educational Platform

- [x] Build the homepage.
- [x] Create bilingual examples.
- [x] Create interactive lessons.
- [x] Build the practice playground.
- [x] Implement solution verification.
- [x] Add hints and explanations.
- [x] Implement learning progress.
- [x] Review Bangla terminology.

Deliverable: A bilingual Theory of Computation learning platform.

### Phase 9 — Production Readiness

- [x] Perform accessibility testing.
- [ ] Perform cross-browser testing.
- [x] Benchmark large machines.
- [x] Verify computational resource limits.
- [x] Test storage failure recovery.
- [x] Review import and export handling.
- [x] Complete SEO configuration.
- [x] Complete documentation.
- [x] Run production build.
- [ ] Deploy to Vercel.

Open items: cross-browser runs need Firefox and WebKit installed for Playwright (only Chrome was available), and deployment needs explicit authorization. Design decisions are recorded in [docs/architecture.md](docs/architecture.md).

---

## 31. Release Strategy

### v0.1.0 — Foundation

- Project setup.
- English and Bangla.
- Theme support.
- Automata data models.
- Basic simulation engine.

### v0.5.0 — Interactive Simulator

- Visual editor.
- DFA, NFA, and ε-NFA.
- Advanced validation.
- Step-by-step execution.
- Transition table.

### v1.0.0 — First Stable Release

- Complete simulator.
- Bilingual interface.
- Live validation.
- Batch testing.
- Local project management.
- Import and export.
- Example machines.
- Responsive design.

### v1.5.0 — Advanced Algorithms

- NFA to DFA conversion.
- ε-transition removal.
- DFA minimization.
- Equivalence checking.
- Language operations.
- Algorithm visualization.

### v2.0.0 — Learning Platform

- Interactive tutorials.
- Practice problems.
- Automatic solution checking.
- Regular expression conversion.
- Advanced learning resources.

---

## 32. Definition of Done

A feature is complete when:

- [x] It follows the established project structure.
- [x] It passes strict TypeScript checking.
- [x] It passes ESLint.
- [x] It follows Prettier formatting.
- [x] It includes relevant automated tests.
- [x] It supports English and Bangla.
- [x] It supports dark and light themes.
- [x] It is keyboard accessible.
- [x] It handles empty and invalid data.
- [x] It handles relevant mathematical edge cases.
- [x] It works on supported screen sizes.
- [x] It does not introduce unnecessary network requests.
- [x] It preserves existing user data.
- [x] It passes the production build.

---

## 33. Instructions for AI Coding Agents

When implementing this project:

1. Read PLAN.md and AGENTS.md before making changes.
2. Inspect kiron0/devkit for architectural conventions.
3. Follow the existing project structure consistently.
4. Implement one development phase at a time.
5. Keep automata algorithms independent of React.
6. Do not hardcode user-facing strings.
7. Add English and Bangla translations together.
8. Write tests alongside algorithm implementations.
9. Never use mock results for simulation or conversion.
10. Never substitute visual animations for actual computation.
11. Never silently modify the accepted language of a machine.
12. Distinguish invalid input from valid rejected input.
13. Treat empty-string acceptance as a first-class case.
14. Prevent infinite traversal of ε-cycles.
15. Keep the machine model as the single source of truth.
16. Preserve unsaved work during navigation and language switching.
17. Prefer existing shadcn/ui components before building new primitives.
18. Avoid unrelated dependencies and unnecessary abstractions.
19. Do not leave nonfunctional buttons or placeholder features.
20. Run lint, type checking, tests, and build before marking a
    phase complete.
21. Update PLAN.md checkboxes as work is completed.
22. Document important implementation decisions.
23. Do not deploy or push changes without authorization.

---

## 34. Future Scope

After completing the finite automata platform, consider extending
Finite with:

- Pushdown Automata (PDA).
- Turing Machine simulator.
- Moore Machine simulator.
- Mealy Machine simulator.
- Regular grammar editor.
- Context-free grammar visualization.
- Parse tree visualization.
- CYK algorithm visualization.
- Pumping lemma exercises.
- JFLAP-compatible import and export.
- Offline PWA support.
- Classroom assignments.
- Collaborative workspaces.

Keep future machine types modular so they can be introduced without
rewriting the finite automata engine.

---

## 35. Product Vision

Finite should become an accessible, mathematically accurate,
visually intuitive, and bilingual Theory of Computation platform.

A student should be able to construct an automaton, understand
its mistakes, observe its execution, verify its behavior, and
learn the underlying mathematical concepts in either English
or Bangla.

![alt text](image.png)
