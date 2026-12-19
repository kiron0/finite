import type { Automaton } from "@/types/automata"
import { normalizeSymbol } from "../engine/tokenize"
import {
  edgePath,
  labelGlyph,
  loopAngle,
  loopPath,
  shortLabel,
  stateRadius,
} from "../layout/geometry"

export interface TableCell {
  symbol: string | null
  targets: string[]
  missing: boolean
  conflict: boolean
  transitionIds: string[]
}

export interface TableRow {
  state: string
  label: string
  initial: boolean
  accepting: boolean
  cells: TableCell[]
}

export function transitionTable(machine: Automaton) {
  const columns: (string | null)[] = [
    ...machine.alphabet,
    ...(machine.type === "epsilon-nfa" ? [null] : []),
  ]
  const rows: TableRow[] = machine.states.map((state) => ({
    state: state.id,
    label: state.label,
    initial: machine.initialStateId === state.id,
    accepting: state.isAccepting,
    cells: columns.map((symbol) => {
      const edges = machine.transitions.filter(
        (edge) =>
          edge.from === state.id &&
          (symbol === null
            ? edge.symbol === null
            : edge.symbol !== null &&
              normalizeSymbol(edge.symbol) === normalizeSymbol(symbol)),
      )
      const targets = [...new Set(edges.map((edge) => edge.to))]
      return {
        symbol,
        targets,
        missing: machine.type === "dfa" && symbol !== null && !targets.length,
        conflict: machine.type === "dfa" && targets.length > 1,
        transitionIds: edges.map((edge) => edge.id),
      }
    }),
  }))
  return { columns, rows }
}

function labelsOf(machine: Automaton) {
  return new Map(machine.states.map((state) => [state.id, state.label]))
}

function cellText(cell: TableCell, labels: Map<string, string>) {
  if (!cell.targets.length) return "∅"
  const names = cell.targets.map((id) => labels.get(id) ?? id)
  return names.length === 1 ? names[0] : `{${names.join(", ")}}`
}

function rowName(row: TableRow) {
  return `${row.initial ? "→ " : ""}${row.accepting ? "* " : ""}${row.label}`
}

export function csvCell(value: string) {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value
  return /[",\n\r]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe
}

export function toCsv(rows: string[][]) {
  return rows.map((row) => row.map(csvCell).join(",")).join("\r\n") + "\r\n"
}

export function tableCsv(machine: Automaton) {
  const { columns, rows } = transitionTable(machine)
  const labels = labelsOf(machine)
  return toCsv([
    ["State", ...columns.map((symbol) => symbol ?? "ε")],
    ...rows.map((row) => [
      rowName(row),
      ...row.cells.map((cell) => cellText(cell, labels)),
    ]),
  ])
}

export function markdownCell(value: string) {
  return value
    .replaceAll("\\", "\\\\")
    .replaceAll("|", "\\|")
    .replace(/[\r\n]+/g, " ")
}

export function tableMarkdown(machine: Automaton) {
  const { columns, rows } = transitionTable(machine)
  const labels = labelsOf(machine)
  const header = ["State", ...columns.map((symbol) => symbol ?? "ε")]
  return [
    `| ${header.map(markdownCell).join(" | ")} |`,
    `| ${header.map(() => "---").join(" | ")} |`,
    ...rows.map(
      (row) =>
        `| ${[rowName(row), ...row.cells.map((cell) => cellText(cell, labels))]
          .map(markdownCell)
          .join(" | ")} |`,
    ),
  ].join("\n")
}

export function latexEscape(value: string) {
  return value.replace(/[\\{}$&#^_%~]/g, (character) =>
    character === "\\"
      ? "\\textbackslash{}"
      : character === "~"
        ? "\\textasciitilde{}"
        : character === "^"
          ? "\\textasciicircum{}"
          : `\\${character}`,
  )
}

function latexText(value: string) {
  return `\\text{${latexEscape(value)}}`
}

export interface FormalDefinition {
  states: string[]
  alphabet: string[]
  start: string | null
  accepting: string[]
  delta: {
    from: string
    symbol: string
    to: string[]
    problem: "missing" | "conflict" | null
  }[]
}

export function formalDefinition(machine: Automaton): FormalDefinition {
  const { rows } = transitionTable(machine)
  const labels = labelsOf(machine)
  return {
    states: machine.states.map((state) => state.label),
    alphabet: machine.alphabet,
    start: machine.initialStateId
      ? (labels.get(machine.initialStateId) ?? null)
      : null,
    accepting: machine.states
      .filter((state) => state.isAccepting)
      .map((state) => state.label),
    delta: rows.flatMap((row) =>
      row.cells
        .filter((cell) => cell.targets.length || cell.missing)
        .map((cell) => ({
          from: row.label,
          symbol: cell.symbol ?? "ε",
          to: cell.targets.map((id) => labels.get(id) ?? id),
          problem: cell.conflict
            ? ("conflict" as const)
            : cell.missing
              ? ("missing" as const)
              : null,
        })),
    ),
  }
}

function setText(items: string[]) {
  return `{${items.join(", ")}}`
}

function deltaTarget(machine: Automaton, to: string[]) {
  if (machine.type === "dfa" && to.length === 1) return to[0]
  return to.length ? setText(to) : "∅"
}

export function formalText(machine: Automaton) {
  const definition = formalDefinition(machine)
  return [
    "M = (Q, Σ, δ, q₀, F)",
    "",
    `Q  = ${setText(definition.states)}`,
    `Σ  = ${setText(definition.alphabet)}`,
    `q₀ = ${definition.start ?? "∅"}`,
    `F  = ${setText(definition.accepting)}`,
    "",
    ...definition.delta.map(
      (entry) =>
        `δ(${entry.from}, ${entry.symbol}) = ${deltaTarget(machine, entry.to)}`,
    ),
  ].join("\n")
}

export function formalMarkdown(machine: Automaton) {
  return ["```text", formalText(machine), "```"].join("\n")
}

export function formalLatex(machine: Automaton) {
  const definition = formalDefinition(machine)
  const set = (items: string[]) =>
    items.length ? `\\{${items.map(latexText).join(", ")}\\}` : "\\emptyset"
  const target = (to: string[]) =>
    machine.type === "dfa" && to.length === 1 ? latexText(to[0]) : set(to)
  return [
    "\\begin{align*}",
    "M &= (Q, \\Sigma, \\delta, q_0, F) \\\\",
    `Q &= ${set(definition.states)} \\\\`,
    `\\Sigma &= ${set(definition.alphabet)} \\\\`,
    `q_0 &= ${definition.start ? latexText(definition.start) : "\\emptyset"} \\\\`,
    `F &= ${set(definition.accepting)}${definition.delta.length ? " \\\\" : ""}`,
    ...definition.delta.map(
      (entry, i) =>
        `\\delta(${latexText(entry.from)}, ${entry.symbol === "ε" ? "\\varepsilon" : latexText(entry.symbol)}) &= ${target(entry.to)}${i < definition.delta.length - 1 ? " \\\\" : ""}`,
    ),
    "\\end{align*}",
  ].join("\n")
}

export function dotEscape(value: string) {
  return value
    .replaceAll("\\", "\\\\")
    .replaceAll('"', '\\"')
    .replace(/\n/g, "\\n")
}

export function toDot(machine: Automaton) {
  const groups = new Map<string, string[]>()
  for (const edge of machine.transitions) {
    const key = JSON.stringify([edge.from, edge.to])
    groups.set(key, [...(groups.get(key) ?? []), edge.symbol ?? "ε"])
  }
  return [
    "digraph finit {",
    "  rankdir=LR;",
    '  node [shape=circle, fontname="Helvetica"];',
    '  __start [shape=point, label=""];',
    ...machine.states.map(
      (state) =>
        `  "${dotEscape(state.id)}" [label="${dotEscape(state.label)}"${state.isAccepting ? ", shape=doublecircle" : ""}];`,
    ),
    ...(machine.initialStateId
      ? [`  __start -> "${dotEscape(machine.initialStateId)}";`]
      : []),
    ...[...groups].map(([key, symbols]) => {
      const [from, to] = JSON.parse(key) as [string, string]
      return `  "${dotEscape(from)}" -> "${dotEscape(to)}" [label="${dotEscape([...new Set(symbols)].join(", "))}"];`
    }),
    "}",
  ].join("\n")
}

export function xmlEscape(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;")
}

export function toSvg(
  machine: Automaton,
  colors = {
    background: "#ffffff",
    foreground: "#171717",
    edge: "#5d5d65",
  },
) {
  const centers = new Map(
    machine.states.map((state) => [
      state.id,
      { x: state.position.x + stateRadius, y: state.position.y + stateRadius },
    ]),
  )
  const groups = new Map<string, string[]>()
  const neighbors = new Map<string, Set<string>>()
  for (const edge of machine.transitions) {
    if (!centers.has(edge.from) || !centers.has(edge.to)) continue
    const key = JSON.stringify([edge.from, edge.to])
    groups.set(key, [...(groups.get(key) ?? []), edge.symbol ?? "ε"])
    if (edge.from !== edge.to) {
      neighbors.set(
        edge.from,
        (neighbors.get(edge.from) ?? new Set()).add(edge.to),
      )
      neighbors.set(
        edge.to,
        (neighbors.get(edge.to) ?? new Set()).add(edge.from),
      )
    }
  }
  const parts: string[] = []
  const points: { x: number; y: number }[] = []
  for (const [key, symbols] of groups) {
    const [from, to] = JSON.parse(key) as [string, string]
    const label = [...new Set(symbols)].join(", ")
    const shown = shortLabel(label)
    const width = shown.length * labelGlyph
    const start = centers.get(from)!
    const geometry =
      from === to
        ? loopPath(
            start,
            loopAngle(
              start,
              [...(neighbors.get(from) ?? [])].map((id) => centers.get(id)!),
              machine.initialStateId === from,
            ),
            width,
          )
        : edgePath(
            start,
            centers.get(to)!,
            groups.has(JSON.stringify([to, from])),
            width,
          )
    if (!geometry) continue
    points.push(geometry.label)
    parts.push(
      `<path d="${geometry.path}" fill="none" stroke="${colors.edge}" stroke-width="1.5" marker-end="url(#arrow)"/>`,
      `<text x="${geometry.label.x}" y="${geometry.label.y}" text-anchor="middle" dominant-baseline="central" font-size="15" font-family="ui-monospace, Menlo, monospace" fill="${colors.foreground}" stroke="${colors.background}" stroke-width="5" paint-order="stroke">${xmlEscape(shown)}</text>`,
    )
  }
  for (const state of machine.states) {
    const center = centers.get(state.id)!
    points.push(
      { x: center.x - stateRadius - 32, y: center.y - stateRadius },
      { x: center.x + stateRadius, y: center.y + stateRadius },
    )
    if (machine.initialStateId === state.id)
      parts.push(
        `<path d="M ${center.x - stateRadius - 28},${center.y} L ${center.x - stateRadius - 2},${center.y}" stroke="${colors.edge}" stroke-width="1.5" marker-end="url(#arrow)"/>`,
      )
    parts.push(
      `<circle cx="${center.x}" cy="${center.y}" r="${stateRadius}" fill="${colors.background}" stroke="${colors.foreground}" stroke-width="2"/>`,
    )
    if (state.isAccepting)
      parts.push(
        `<circle cx="${center.x}" cy="${center.y}" r="${stateRadius - 5}" fill="none" stroke="${colors.foreground}" stroke-width="1.5"/>`,
      )
    parts.push(
      `<text x="${center.x}" y="${center.y}" text-anchor="middle" dominant-baseline="central" font-size="16" font-family="ui-monospace, Menlo, monospace" fill="${colors.foreground}">${xmlEscape(shortLabel(state.label))}</text>`,
    )
  }
  const pad = 32
  const xs = points.map((point) => point.x)
  const ys = points.map((point) => point.y)
  const minX = (xs.length ? Math.min(...xs) : 0) - pad
  const minY = (ys.length ? Math.min(...ys) : 0) - pad
  const width = (xs.length ? Math.max(...xs) : 0) + pad - minX
  const height = (ys.length ? Math.max(...ys) : 0) + pad - minY
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${minX} ${minY} ${width} ${height}" width="${Math.ceil(width)}" height="${Math.ceil(height)}">`,
    `<defs><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${colors.edge}"/></marker></defs>`,
    `<rect x="${minX}" y="${minY}" width="${width}" height="${height}" fill="${colors.background}"/>`,
    ...parts,
    "</svg>",
  ].join("")
}
