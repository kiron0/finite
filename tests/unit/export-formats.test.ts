import { blankMachine } from "@/lib/automata/edit"
import {
  csvCell,
  formalDefinition,
  formalLatex,
  formalMarkdown,
  formalText,
  tableCsv,
  tableMarkdown,
  toDot,
  toSvg,
  transitionTable,
} from "@/lib/automata/serializers"
import { expect, test } from "vitest"
import { aStarBStar, build, endsInOne } from "../fixtures/machines"

test.each([
  ["", ""],
  ["ক", "ক"],
  ["=1", "'=1"],
  ["+1", "'+1"],
  ["-1", "'-1"],
  ["@x", "'@x"],
  ["\t1", "'\t1"],
  ["\r1", `"'\r1"`],
  ["two,fields", '"two,fields"'],
  ["two\nrows", '"two\nrows"'],
  ['=fn("a")', `"'=fn(""a"")"`],
])("CSV escapes %j", (value, expected) => expect(csvCell(value)).toBe(expected))

test("CSV and Markdown include the epsilon column and mark accepting and initial rows", () => {
  expect(tableCsv(aStarBStar)).toBe(
    "State,a,b,ε\r\n→ q0,q0,∅,q1\r\n* q1,∅,q1,∅\r\n",
  )
  expect(tableMarkdown(aStarBStar)).toContain("| → q0 | q0 | ∅ | q1 |")
  expect(formalMarkdown(aStarBStar)).toBe(
    ["```text", formalText(aStarBStar), "```"].join("\n"),
  )
  expect(formalText(aStarBStar)).toContain("δ(q0, ε) = {q1}")
  expect(formalLatex(aStarBStar)).toContain("\\varepsilon")
})

test("Markdown escapes pipes, backslashes and embedded line breaks", () => {
  const machine = build("nfa", ["|", "\\"], ["q0"], [])
  machine.states[0].label = "a\r\nb"
  expect(tableMarkdown(machine).split("\n")).toEqual([
    "| State | \\| | \\\\ |",
    "| --- | --- | --- |",
    "| → * a b | ∅ | ∅ |",
  ])
})

test.each([
  ["\\", "\\textbackslash{}"],
  ["~", "\\textasciitilde{}"],
  ["^", "\\textasciicircum{}"],
  ...Array.from("{}$&#_%", (c) => [c, "\\" + c]),
])(
  "LaTeX encodes reserved character %s in labels and symbols",
  (char, escaped) => {
    const machine = build("dfa", [char], ["q0"], [["q0", char, "q0"]])
    machine.states[0].label = char
    const text = "\\text{" + escaped + "}"
    expect(formalLatex(machine)).toContain(
      `\\delta(${text}, ${text}) &= ${text}`,
    )
  },
)

test("a normalized transition cell keeps all ids but lists unique destinations and exact problems", () => {
  const machine = build(
    "dfa",
    ["é"],
    ["q1"],
    [
      ["q0", "e\u0301", "q0"],
      ["q0", "é", "q0"],
      ["q0", "é", "q1"],
    ],
  )
  expect(transitionTable(machine).rows[0].cells).toEqual([
    {
      symbol: "é",
      transitionIds: ["t0", "t1", "t2"],
      targets: ["q0", "q1"],
      conflict: true,
      missing: false,
    },
  ])
  expect(formalDefinition(machine).delta).toEqual([
    { from: "q0", symbol: "é", to: ["q0", "q1"], problem: "conflict" },
    { from: "q1", symbol: "é", to: [], problem: "missing" },
  ])
  expect(formalText(machine)).toContain("δ(q1, é) = ∅")
  expect(tableCsv(machine)).toContain('"{q0, q1}"')
})

test("exports incomplete drafts with empty sets and no start arrow", () => {
  const machine = blankMachine("dfa", [])
  expect(formalDefinition(machine)).toEqual({
    states: [],
    alphabet: [],
    start: null,
    accepting: [],
    delta: [],
  })
  expect(formalText(machine)).toContain("q₀ = ∅")
  expect(formalLatex(machine)).toContain("q_0 &= \\emptyset")
  expect(toDot(machine)).not.toContain("__start ->")
  expect(toSvg(machine)).toContain('viewBox="-32 -32 64 64"')
})

test("missing state labels fall back to referenced ids", () => {
  const machine = {
    ...endsInOne,
    initialStateId: "gone",
    states: endsInOne.states.slice(0, 1),
  }
  expect(formalDefinition(machine)).toMatchObject({
    start: null,
    delta: [{ to: ["q0"] }, { to: ["q1"] }],
  })
  expect(tableCsv(machine)).toContain("q0,q0,q1")
})

test("DOT groups duplicate labels, escapes newlines and marks the start", () => {
  const machine = build(
    "epsilon-nfa",
    ["a"],
    [],
    [
      ["q0", "a", "q1"],
      ["q0", null, "q1"],
      ["q0", "a", "q1"],
    ],
  )
  machine.states[0].label = 'a"\nb'
  const dot = toDot(machine)
  expect(dot).toContain('__start -> "q0"')
  expect(dot).toContain('label="a\\"\\nb"')
  expect(dot.match(/"q0" -> "q1"/g)).toHaveLength(1)
  expect(dot).toContain('label="a, ε"')
})

test("SVG escapes both labels and symbols and applies supplied colors", () => {
  const raw = `<&>"'`
  const machine = build("nfa", [raw], ["q0"], [["q0", raw, "q0"]])
  machine.states[0].label = raw
  const svg = toSvg(machine, {
    background: "#123",
    foreground: "#456",
    edge: "#789",
  })
  expect(svg.split("&lt;&amp;&gt;&quot;&apos;")).toHaveLength(3)
  expect(svg.match(/<circle /g)).toHaveLength(2)
  for (const color of ["#123", "#456", "#789"]) expect(svg).toContain(color)
})
