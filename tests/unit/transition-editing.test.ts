import {
  addState,
  addSymbol,
  blankMachine,
  copyFragment,
  movePositions,
  pasteFragment,
  removeStates,
  setCellTargets,
  setTransitionSymbols,
  symbolsBetween,
} from "@/lib/automata/edit"
import { transitionTable } from "@/lib/automata/serializers"
import { validateMachine } from "@/lib/automata/validation"
import { expect, test } from "vitest"
import { build } from "../fixtures/machines"

const machine = build(
  "epsilon-nfa",
  ["é", "b"],
  ["q1"],
  [
    ["q0", null, "q1"],
    ["q0", null, "q1"],
    ["q0", "e\u0301", "q1"],
    ["q0", "é", "q1"],
    ["q1", "b", "q0"],
  ],
)

for (const symbol of ["é", null]) {
  for (const targets of [[], ["q0"], ["q1"], ["q1", "q0"]]) {
    test(`setting q0 on ${symbol ?? "ε"} to {${targets.join(",")}} changes only that table cell`, () => {
      const result = setCellTargets(machine, "q0", symbol, targets)
      const before = transitionTable(machine)
      const after = transitionTable(result)
      const column = before.columns.indexOf(symbol)
      const cell = after.rows[0].cells[column]
      expect(cell.targets).toEqual(targets)
      expect(cell.transitionIds).toHaveLength(targets.length)
      if (targets.includes("q1"))
        expect(cell.transitionIds).toContain(symbol === null ? "t0" : "t2")
      expect(after.rows[1]).toEqual(before.rows[1])
      expect(after.rows[0].cells.filter((_, i) => i !== column)).toEqual(
        before.rows[0].cells.filter((_, i) => i !== column),
      )
      expect(setCellTargets(result, "q0", symbol, targets)).toEqual(result)
    })
  }
}

test("editing grouped transitions preserves stable ids, collapses duplicates and adds new symbols once", () => {
  const updated = setTransitionSymbols(machine, "q0", "q1", [
    null,
    "é",
    "e\u0301",
    "c",
    null,
    "c",
  ])
  expect(updated.alphabet).toEqual(["é", "b", "c"])
  expect(symbolsBetween(updated, "q0", "q1")).toEqual([null, "e\u0301", "c"])
  expect(updated.transitions.slice(0, 3).map((edge) => edge.id)).toEqual([
    "t0",
    "t2",
    "t4",
  ])
  expect(validateMachine(updated).errors).toEqual([])
  const cleared = setTransitionSymbols(updated, "q0", "q1", [])
  expect(cleared.transitions).toEqual([machine.transitions[4]])
  expect(setTransitionSymbols(cleared, "q0", "q1", [null]).alphabet).toEqual(
    cleared.alphabet,
  )
})

test("pasting a fragment remaps internal edges, excludes external endpoints and never inserts ε in the alphabet", () => {
  const fragment = copyFragment(machine, ["q0", "q1"])
  fragment.transitions.push({
    id: "external",
    from: "q0",
    to: "gone",
    symbol: "x",
  })
  const target = blankMachine("epsilon-nfa", ["é"])
  expect(validateMachine(target).errors.map((e) => e.code)).toEqual([
    "ST001",
    "ST005",
  ])
  expect(
    pasteFragment(target, { states: [], transitions: [] }).machine,
  ).toEqual(target)
  const pasted = pasteFragment(target, fragment, { x: -20, y: 35 })
  expect(pasted.machine.initialStateId).toBe(pasted.ids[0])
  expect(pasted.machine.alphabet).toEqual(["é", "b"])
  expect(pasted.machine.states.map((s) => s.position)).toEqual([
    { x: -20, y: 35 },
    { x: 130, y: 35 },
  ])
  expect(pasted.machine.transitions).toHaveLength(machine.transitions.length)
  expect(validateMachine(pasted.machine).isValid).toBe(true)
})

test("default labels fill gaps across decimal and subscript spellings", () => {
  const machine = build("nfa", [], [], [], ["q0", "q₁", "q3"])
  expect(addState(machine, { label: "   " }).machine.states.at(-1)?.label).toBe(
    "q₂",
  )
  expect(
    addState(machine, { id: "new", label: " e\u0301 " }).machine.states.at(-1),
  ).toMatchObject({ id: "new", label: "é" })
})

test("alphabet edits normalize Unicode and stop at the symbol limit", () => {
  const machine = blankMachine(
    "dfa",
    Array.from({ length: 255 }, (_, i) => String(i)),
  )
  const updated = addSymbol(machine, "e\u0301")
  expect(updated.alphabet.at(-1)).toBe("é")
  expect(addSymbol(updated, "x")).toBe(updated)
  expect(addSymbol(blankMachine("dfa", ["é"]), "e\u0301").alphabet).toEqual([
    "é",
  ])
})

test("moving and deleting a noninitial state leaves the start and its position intact", () => {
  const moved = movePositions(machine, new Map([["q1", { x: -10, y: 40 }]]))
  expect(moved.states[0]).toEqual(machine.states[0])
  expect(moved.states[1].position).toEqual({ x: -10, y: 40 })
  const remaining = removeStates(moved, ["q1"])
  expect(remaining.initialStateId).toBe("q0")
  expect(remaining.states).toEqual([machine.states[0]])
  expect(remaining.transitions).toEqual([])
})
