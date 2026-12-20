import {
  equivalence,
  minimizeDfa,
  removeEpsilon,
} from "@/lib/automata/algorithms"
import { removeSymbol, setCellTargets } from "@/lib/automata/edit"
import { computationTree } from "@/lib/automata/engine/computation-tree"
import { simulate } from "@/lib/automata/engine/simulate"
import { shortLabel } from "@/lib/automata/layout/geometry"
import { runAlgorithm } from "@/lib/automata/run"
import { toDot } from "@/lib/automata/serializers"
import { validateMachine } from "@/lib/automata/validation"
import { previewRepair } from "@/lib/automata/validation/repair"
import { automatonSchema } from "@/lib/automata/validation/schema"
import { verifySolution } from "@/lib/automata/verify"
import { expect, test } from "vitest"
import { build } from "../fixtures/machines"

test("a user state called __sink stays accepting only where specified", () => {
  const source = build("dfa", ["0", "1"], ["__sink"], [["q0", "1", "__sink"]])
  source.states[1].label = "∅"
  const result = minimizeDfa(source)
  expect(equivalence(result.machine, source).equivalent).toBe(true)
  expect(simulate(result.machine, "0").accepted).toBe(false)
  expect(validateMachine(result.machine).isValid).toBe(true)
})

test("DOT start marker never shadows an existing node", () => {
  const machine = build(
    "nfa",
    ["a"],
    ["__start_"],
    [["__start", "a", "__start_"]],
    undefined,
    "__start",
  )
  expect(toDot(machine)).toContain('__start__ -> "__start"')
})

test("epsilon removal generates unique bounded transition IDs for ambiguous triples", () => {
  const end = "d".repeat(256)
  const source = build(
    "epsilon-nfa",
    ["c", "b-c"],
    [end],
    [
      ["a", null, "a-b"],
      ["a-b", "c", end],
      ["a", "b-c", end],
    ],
    undefined,
    "a",
  )
  const { machine } = removeEpsilon(source)
  expect(automatonSchema.safeParse(machine).success).toBe(true)
  expect(validateMachine(machine, { tokenMode: true }).isValid).toBe(true)
  expect(simulate(machine, ["c"]).accepted).toBe(true)
  expect(simulate(machine, ["b-c"]).accepted).toBe(true)
})

test("a missing start state cannot be converted to a plausible result", () => {
  const source = build("nfa", ["0"], ["q0"], [])
  expect(
    runAlgorithm({
      op: "subset",
      machine: { ...source, initialStateId: null },
    }),
  ).toEqual({ ok: false, error: "invalid" })
})

test("epsilon removal honors the transition budget even when closure expands one edge", () => {
  const machine = build(
    "epsilon-nfa",
    ["a"],
    ["q1"],
    [
      ["q0", null, "q1"],
      ["q1", "a", "q1"],
    ],
  )
  expect(removeEpsilon(machine, 2).machine.transitions).toHaveLength(2)
  expect(() => removeEpsilon(machine, 1)).toThrow("limit-exceeded")
})

test("a converter output beyond project capacity is reported before opening", () => {
  const states = Array.from({ length: 500 }, (_, i) => "q" + i)
  const source = build("nfa", ["a"], [], [], states)
  expect(runAlgorithm({ op: "star", machine: source })).toEqual({
    ok: false,
    error: "limit",
  })
})

test("an NFA table edit inserts each selected target once", () => {
  const source = build("nfa", ["a"], ["q1"], [])
  expect(
    setCellTargets(source, "q0", "a", ["q1", "q1"]).transitions,
  ).toHaveLength(1)
})

for (const symbol of ["é", "ো", "각"]) {
  const other = symbol.normalize("NFD")
  const source = build("nfa", [symbol], ["q1"], [["q0", other, "q1"]])
  test(`editing and repairing equivalent forms of ${symbol}`, () => {
    const duplicate = {
      ...source,
      transitions: [
        ...source.transitions,
        { id: "other", from: "q0", to: "q1", symbol },
      ],
    }
    const issue = validateMachine(duplicate).warnings.find(
      (entry) => entry.code === "TR004",
    )!
    expect(previewRepair(duplicate, issue)?.transitions).toEqual(
      source.transitions,
    )
    expect(removeSymbol(source, symbol).transitions).toEqual([])
    expect(removeSymbol(source, other).alphabet).toEqual([])
  })
  test(`tree, practice and simulation agree on ${symbol}`, () => {
    expect(simulate(source, [other]).accepted).toBe(true)
    expect(computationTree(source, [other]).nodes.at(-1)?.status).toBe(
      "accepting",
    )
    expect(
      verifySolution(source, {
        type: "nfa",
        alphabet: [other],
        reference: source,
        samples: [],
        hidden: [],
      }).status,
    ).toBe("correct")
  })
}

test.each(["😀", "কি", "👩‍💻"])(
  "diagram truncation preserves %s graphemes",
  (symbol) => {
    expect(shortLabel(symbol.repeat(10))).toBe(symbol.repeat(10))
    expect(shortLabel(symbol.repeat(11))).toBe(symbol.repeat(9) + "…")
  },
)
