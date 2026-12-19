import { expect, test } from "vitest"
import { endsInOne } from "../../src/data/examples/dfa"
import {
  validateInput,
  validateMachine,
} from "../../src/lib/automata/validation"

test("counts distinct DFA destinations and keeps duplicate edges as warnings", () => {
  const machine = structuredClone(endsInOne)
  machine.transitions.push({ ...machine.transitions[0], id: "copy" })
  const duplicate = validateMachine(machine)
  expect(duplicate.isValid).toBe(true)
  expect(duplicate.warnings.map(({ code }) => code)).toContain("TR004")
  machine.transitions.push({
    ...machine.transitions[0],
    id: "conflict",
    to: "q1",
  })
  expect(validateMachine(machine).errors.map(({ code }) => code)).toContain(
    "TR008",
  )
})
test("distinguishes strict and partial DFA validation", () => {
  const machine = { ...endsInOne, transitions: endsInOne.transitions.slice(1) }
  expect(validateMachine(machine).errors.map(({ code }) => code)).toContain(
    "TR009",
  )
  const partial = validateMachine(machine, { strict: false })
  expect(partial.isValid).toBe(true)
  expect(partial.warnings.map(({ code }) => code)).toContain("TR009")
})
test("epsilon cycles are informational and input diagnostics identify Bangla positions", () => {
  const machine = {
    ...endsInOne,
    type: "epsilon-nfa" as const,
    transitions: [{ id: "e", from: "q0", to: "q0", symbol: null }],
  }
  const result = validateMachine(machine)
  expect(result.isValid).toBe(true)
  expect(result.information.map(({ code }) => code)).toContain("TR011")
  expect(validateInput("কাখা", ["কা"]).errors[0]).toMatchObject({
    code: "IN001",
    inputIndex: 1,
    symbols: ["খা"],
  })
})
