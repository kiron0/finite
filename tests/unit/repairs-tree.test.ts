import { expect, test } from "vitest"
import { endsInOne } from "../../src/data/examples/dfa"
import { emptyOrOnes } from "../../src/data/examples/epsilon-nfa"
import { computationTree } from "../../src/lib/automata/engine/computation-tree"
import { simulate } from "../../src/lib/automata/engine/simulate"
import { validateMachine } from "../../src/lib/automata/validation"
import { previewRepair } from "../../src/lib/automata/validation/repair"

test("DFA completion previews an explicit sink and preserves partial semantics", () => {
  const partial = { ...endsInOne, transitions: endsInOne.transitions.slice(1) }
  const issue = validateMachine(partial).errors.find(
    ({ code }) => code === "TR009",
  )
  expect(issue).toBeDefined()
  if (!issue) return
  const repaired = previewRepair(partial, issue)
  expect(repaired && validateMachine(repaired).isValid).toBe(true)
  expect(repaired?.states.length).toBe(3)
  expect(partial.states.length).toBe(2)
  if (!repaired) return
  for (const word of ["", "0", "1", "011", "1010", "11"]) {
    expect(simulate(repaired, word).accepted).toBe(
      simulate(partial, word, { strict: false }).accepted,
    )
  }
})
test("completion never resolves nondeterminism by picking a destination", () => {
  const machine = {
    ...endsInOne,
    transitions: [
      ...endsInOne.transitions.slice(1),
      { id: "extra", from: "q0", to: "q0", symbol: "1" },
    ],
  }
  const issue = validateMachine(machine).errors.find(
    ({ code }) => code === "TR009",
  )
  expect(issue && previewRepair(machine, issue)).toBeNull()
})
test("NFA tree merges epsilon cycles and stays bounded without deciding acceptance", () => {
  const machine = {
    ...emptyOrOnes,
    transitions: [
      ...emptyOrOnes.transitions,
      { id: "cycle", from: "q1", to: "q0", symbol: null },
    ],
  }
  const full = computationTree(machine, [])
  expect(full.nodes.map(({ status }) => status)).toEqual([
    "open",
    "accepting",
    "merged",
  ])
  expect(full.truncated).toBe(false)
  expect(computationTree(machine, ["1", "1"], 2)).toMatchObject({
    truncated: true,
  })
  expect(simulate(machine, "11").accepted).toBe(true)
})
