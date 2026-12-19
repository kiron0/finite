import { expect, test } from "vitest"
import {
  csvCell,
  dotEscape,
  formalLatex,
  formalText,
  tableCsv,
  tableMarkdown,
  toDot,
  toSvg,
  transitionTable,
} from "../../src/lib/automata/serializers"
import {
  decodeSnapshot,
  encodeSnapshot,
} from "../../src/lib/automata/serializers/share"
import { build, endsInOne, endsInZeroOne } from "../fixtures/machines"

test("transition table flags missing and conflicting DFA cells", () => {
  const machine = build(
    "dfa",
    ["a", "b"],
    ["q1"],
    [
      ["q0", "a", "q0"],
      ["q0", "a", "q1"],
    ],
  )
  const { rows } = transitionTable(machine)
  expect(rows[0].cells[0].conflict).toBe(true)
  expect(rows[0].cells[1].missing).toBe(true)
})

test("exports escape spreadsheet formulas and markup", () => {
  expect(csvCell("=SUM(A1)")).toBe("'=SUM(A1)")
  expect(csvCell('a,"b"')).toBe('"a,""b"""')
  expect(tableCsv(endsInOne)).toContain("→ q0,q0,q1")
  expect(tableMarkdown(endsInZeroOne)).toContain("| → q0 | {q0, q1} | q0 |")
  expect(dotEscape('a"b\\')).toBe('a\\"b\\\\')
  expect(toDot(endsInOne)).toContain('"q1" [label="q1", shape=doublecircle]')
  expect(
    toSvg({
      ...endsInOne,
      states: [{ ...endsInOne.states[0], label: "<x>" }, endsInOne.states[1]],
    }),
  ).toContain("&lt;x&gt;")
})

test("formal definition lists the real transition function", () => {
  expect(formalText(endsInOne)).toContain("δ(q0, 1) = q1")
  expect(formalText(endsInZeroOne)).toContain("δ(q0, 0) = {q0, q1}")
  expect(
    formalLatex({ ...endsInOne, alphabet: ["$"], transitions: [] }),
  ).toContain("\\$")
})

test("share snapshots round-trip and reject garbage", async () => {
  const payload = await encodeSnapshot(endsInZeroOne)
  expect(await decodeSnapshot(payload)).toEqual(endsInZeroOne)
  expect(await decodeSnapshot("not-a-payload")).toBeNull()
})
