import { expect, test } from "vitest"
import * as edit from "../../src/lib/automata/edit"
import { build, endsInOne } from "../fixtures/machines"

test("adds states with default labels and free positions", () => {
  const blank = edit.blankMachine("nfa", ["a"])
  const first = edit.addState(blank)
  expect(first.machine.states[0].label).toBe("q₀")
  expect(first.machine.initialStateId).toBe(first.id)
  const second = edit.addState(first.machine)
  expect(second.machine.states[1].label).toBe("q₁")
  expect(second.machine.states[1].position).not.toEqual(
    second.machine.states[0].position,
  )
  expect(edit.addState(blank, { label: " x " }).machine.states[0].label).toBe(
    "x",
  )
  expect(edit.freePosition(second.machine.states, { x: 0, y: 0 })).toBeDefined()
  expect(edit.subscript(12)).toBe("₁₂")
})

test("renames, sets initial, toggles accepting and removes states", () => {
  let m = edit.renameState(endsInOne, "q0", "start")
  expect(m.states[0].label).toBe("start")
  m = edit.setInitial(m, "q1")
  expect(m.initialStateId).toBe("q1")
  expect(edit.setInitial(m, "missing")).toBe(m)
  m = edit.toggleAccepting(m, ["q0", "q1"])
  expect(m.states.every((state) => state.isAccepting)).toBe(true)
  m = edit.toggleAccepting(m, ["q0"], false)
  expect(m.states[0].isAccepting).toBe(false)
  m = edit.removeStates(m, ["q1"])
  expect(m.initialStateId).toBeNull()
  expect(m.transitions.every((t) => t.from !== "q1" && t.to !== "q1")).toBe(
    true,
  )
})

test("copies, pastes and duplicates fragments with fresh ids and labels", () => {
  const fragment = edit.copyFragment(endsInOne, ["q0", "q1"])
  expect(fragment.transitions).toHaveLength(4)
  const pasted = edit.pasteFragment(endsInOne, fragment)
  expect(pasted.machine.states).toHaveLength(4)
  expect(pasted.machine.states.map((s) => s.label)).toContain("q0′")
  expect(new Set(pasted.machine.states.map((s) => s.id)).size).toBe(4)
  const withNewSymbol = edit.pasteFragment(edit.blankMachine("nfa", []), {
    states: [endsInOne.states[0]],
    transitions: [{ id: "x", from: "q0", to: "q0", symbol: "z" }],
  })
  expect(withNewSymbol.machine.alphabet).toEqual(["z"])
  expect(edit.duplicateStates(endsInOne, ["q0"]).ids).toHaveLength(1)
})

test("edits transition symbols and table cells", () => {
  let m = edit.setTransitionSymbols(endsInOne, "q0", "q1", ["1", "2"])
  expect(edit.symbolsBetween(m, "q0", "q1").sort()).toEqual(["1", "2"])
  expect(m.alphabet).toContain("2")
  m = edit.setTransitionSymbols(m, "q0", "q1", [])
  expect(edit.symbolsBetween(m, "q0", "q1")).toEqual([])
  const nfa = build("nfa", ["a"], [], [], ["q0", "q1"])
  m = edit.setCellTargets(nfa, "q0", "a", ["q0", "q1"])
  expect(m.transitions).toHaveLength(2)
  m = edit.setCellTargets(m, "q0", "a", ["q1"])
  expect(m.transitions.map((t) => t.to)).toEqual(["q1"])
  m = edit.removeTransitions(m, [m.transitions[0].id])
  expect(m.transitions).toEqual([])
})

test("manages the alphabet", () => {
  expect(edit.addSymbol(endsInOne, "2").alphabet).toEqual(["0", "1", "2"])
  expect(edit.addSymbol(endsInOne, "1")).toBe(endsInOne)
  expect(edit.addSymbol(endsInOne, "  ")).toBe(endsInOne)
  const m = edit.removeSymbol(endsInOne, "0")
  expect(m.alphabet).toEqual(["1"])
  expect(m.transitions.every((t) => t.symbol !== "0")).toBe(true)
})

test("aligns, distributes and lays out states", () => {
  const m = build(
    "nfa",
    ["a"],
    [],
    [
      ["q0", "a", "q1"],
      ["q1", "a", "q2"],
    ],
  )
  const moved = edit.movePositions(
    m,
    new Map([
      ["q0", { x: 0, y: 50 }],
      ["q1", { x: 10, y: 0 }],
      ["q2", { x: 100, y: 20 }],
    ]),
  )
  for (const mode of ["left", "center", "right"] as const)
    expect(
      new Set(
        edit
          .align(moved, ["q0", "q1", "q2"], mode)
          .states.map((s) => s.position.x),
      ).size,
    ).toBe(1)
  for (const mode of ["top", "middle", "bottom"] as const)
    expect(
      new Set(
        edit
          .align(moved, ["q0", "q1", "q2"], mode)
          .states.map((s) => s.position.y),
      ).size,
    ).toBe(1)
  expect(edit.align(moved, ["q0"], "left")).toBe(moved)
  const spread = edit.distribute(moved, ["q0", "q1", "q2"], "x")
  expect(spread.states.find((s) => s.id === "q1")!.position.x).toBe(50)
  expect(edit.distribute(moved, ["q0", "q1"], "x")).toBe(moved)
  const laid = edit.autoLayout(m)
  expect(laid.states.map((s) => s.position.x)).toEqual([0, 170, 340])
})
