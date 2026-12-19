import { expect, test } from "vitest"
import { validateMachine } from "../../src/lib/automata/validation"
import { build, endsInOne } from "../fixtures/machines"

const codes = (machine: Parameters<typeof validateMachine>[0]) => {
  const result = validateMachine(machine)
  return [...result.errors, ...result.warnings, ...result.information].map(
    (issue) => issue.code,
  )
}

test("duplicate state ids", () => {
  const machine = structuredClone(endsInOne)
  machine.states.push({ ...machine.states[0], label: "other" })
  expect(codes(machine)).toContain("ST004")
})
test("duplicate state labels", () => {
  const machine = structuredClone(endsInOne)
  machine.states[1].label = machine.states[0].label
  expect(codes(machine)).toContain("ST003")
})
test("missing initial state", () => {
  expect(codes({ ...endsInOne, initialStateId: null })).toContain("ST005")
})
test("invalid transition references", () => {
  const machine = structuredClone(endsInOne)
  machine.transitions.push({ id: "x", from: "nope", to: "gone", symbol: "0" })
  expect(codes(machine)).toEqual(expect.arrayContaining(["TR001", "TR002"]))
})
test("invalid symbols", () => {
  const machine = structuredClone(endsInOne)
  machine.transitions.push({ id: "x", from: "q0", to: "q1", symbol: "2" })
  expect(codes(machine)).toContain("TR003")
})
test("unreachable states", () => {
  const machine = build(
    "nfa",
    ["a"],
    ["q1"],
    [["q0", "a", "q1"]],
    ["q0", "q1", "q2"],
  )
  expect(codes(machine)).toContain("ST009")
})
test("nonproductive states", () => {
  const machine = build(
    "nfa",
    ["a"],
    ["q1"],
    [
      ["q0", "a", "q1"],
      ["q0", "a", "q2"],
    ],
  )
  expect(codes(machine)).toContain("ST010")
})
test("empty accepting set", () => {
  expect(codes(build("nfa", ["a"], [], [["q0", "a", "q0"]]))).toContain("ST008")
})
test("incomplete DFA", () => {
  expect(
    codes(build("dfa", ["a", "b"], ["q0"], [["q0", "a", "q0"]])),
  ).toContain("TR009")
})
test("conflicting DFA transitions", () => {
  const machine = build(
    "dfa",
    ["a"],
    ["q1"],
    [
      ["q0", "a", "q0"],
      ["q0", "a", "q1"],
      ["q1", "a", "q1"],
    ],
  )
  expect(codes(machine)).toContain("TR008")
})
