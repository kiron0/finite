import { expect, test } from "vitest"
import { runAlgorithm } from "../../src/lib/automata/run"
import { validateMachine } from "../../src/lib/automata/validation"
import { previewRepair } from "../../src/lib/automata/validation/repair"
import { build, endsInOne, endsInZeroOne } from "../fixtures/machines"

const issue = (
  machine: Parameters<typeof validateMachine>[0],
  code: string,
) => {
  const report = validateMachine(machine)
  return [...report.errors, ...report.warnings].find(
    (entry) => entry.code === code,
  )!
}

test("previews each supported repair", () => {
  const duplicate = structuredClone(endsInOne)
  duplicate.transitions.push({ ...duplicate.transitions[0], id: "dup" })
  expect(
    previewRepair(duplicate, issue(duplicate, "TR004"))?.transitions,
  ).toHaveLength(4)

  const symbol = structuredClone(endsInOne)
  symbol.transitions.push({ id: "x", from: "q0", to: "q1", symbol: "2" })
  expect(previewRepair(symbol, issue(symbol, "TR003"))?.alphabet).toContain("2")

  const epsilon = build("nfa", ["a"], ["q0"], [["q0", null, "q0"]])
  expect(previewRepair(epsilon, issue(epsilon, "TR007"))?.type).toBe(
    "epsilon-nfa",
  )

  const names = structuredClone(endsInOne)
  names.states[1].label = "q0"
  expect(previewRepair(names, issue(names, "ST003"))?.states[1].label).toBe(
    "q0 2",
  )

  const unreachable = build(
    "nfa",
    ["a"],
    ["q1"],
    [["q0", "a", "q1"]],
    ["q0", "q1", "q2"],
  )
  expect(
    previewRepair(unreachable, issue(unreachable, "ST009"))?.states,
  ).toHaveLength(2)

  const position = structuredClone(endsInOne)
  position.states[0].position.x = Number.NaN
  expect(
    previewRepair(position, issue(position, "ST013"))?.states[0].position,
  ).toEqual({ x: 0, y: 64 })

  const partial = build("dfa", ["0", "1"], ["q1"], [["q0", "1", "q1"]])
  const completed = previewRepair(partial, issue(partial, "TR009"))
  expect(completed?.states.map((s) => s.label)).toContain("∅")
  expect(validateMachine(completed!).isValid).toBe(true)
})

test("dispatches algorithm requests and maps errors", () => {
  expect(runAlgorithm({ op: "subset", machine: endsInZeroOne }).ok).toBe(true)
  expect(
    runAlgorithm({ op: "remove-epsilon", machine: endsInZeroOne }).ok,
  ).toBe(true)
  expect(runAlgorithm({ op: "minimize", machine: endsInZeroOne })).toEqual({
    ok: false,
    error: "determinism",
  })
  for (const operation of [
    "union",
    "intersection",
    "difference",
    "symmetric-difference",
  ] as const)
    expect(
      runAlgorithm({
        op: "product",
        machine: endsInOne,
        other: endsInZeroOne,
        operation,
      }).ok,
    ).toBe(true)
  for (const op of ["equivalence", "inclusion", "concatenate"] as const)
    expect(
      runAlgorithm({ op, machine: endsInOne, other: endsInZeroOne }).ok,
    ).toBe(true)
  for (const op of [
    "complement",
    "star",
    "emptiness",
    "epsilon-to-dfa",
  ] as const)
    expect(runAlgorithm({ op, machine: endsInOne }).ok).toBe(true)
})
