import { expect, test } from "vitest"
import { simulate } from "../../src/lib/automata/engine/simulate"
import type { Automaton } from "../../src/types/automata"

function machine(type: Automaton["type"]): Automaton {
  return {
    id: "m",
    name: "m",
    type,
    alphabet: ["কা", "কি"],
    states: [
      { id: "q0", label: "q0", position: { x: 0, y: 0 }, isAccepting: false },
      { id: "q1", label: "q1", position: { x: 0, y: 0 }, isAccepting: true },
    ],
    transitions: [
      { id: "a", from: "q0", to: "q1", symbol: "কা" },
      { id: "b", from: "q1", to: "q1", symbol: "কি" },
    ],
    initialStateId: "q0",
  }
}
test("consumes Bangla graphemes, keeping the unconsumed tape at each step", () => {
  const result = simulate(machine("nfa"), "কাকি")
  expect(result.status).toBe("accepted")
  expect(result.steps.map((step) => step.remainingInput)).toEqual([
    ["কা", "কি"],
    ["কি"],
    [],
  ])
})
test("partial DFA is opt-in and invalid is distinct from rejection", () => {
  expect(simulate(machine("dfa"), "কা").status).toBe("invalid")
  expect(simulate(machine("dfa"), "কা", { strict: false }).accepted).toBe(true)
  expect(simulate(machine("dfa"), "কি", { strict: false }).accepted).toBe(false)
  expect(simulate(machine("dfa"), "1", { strict: false }).accepted).toBeNull()
})
test("epsilon cycles terminate and may accept the empty word", () => {
  const m = machine("epsilon-nfa")
  m.transitions.push(
    { id: "e", from: "q0", to: "q1", symbol: null },
    { id: "r", from: "q1", to: "q0", symbol: null },
  )
  const result = simulate(m, "")
  expect(result.accepted).toBe(true)
  expect(result.finalStates).toEqual(["q0", "q1"])
  expect(result.steps[0].epsilonTransitionIds).toEqual(["e", "r"])
})
test("deduplicates NFA destinations without discarding traversed edge IDs", () => {
  const m = machine("nfa")
  m.transitions.push({ id: "another", from: "q0", to: "q1", symbol: "কা" })
  const result = simulate(m, ["কা"])
  expect(result.finalStates).toEqual(["q1"])
  expect(result.steps[1].transitionIds).toEqual(["a", "another"])
})
test("cancelled and bounded simulations never report rejection", () => {
  expect(
    simulate(machine("nfa"), "কা", { signal: AbortSignal.abort() }).status,
  ).toBe("cancelled")
  const result = simulate(machine("nfa"), "কা", { maxOperations: 0 })
  expect(result.status).toBe("limit-exceeded")
  expect(result.accepted).toBeNull()
})
