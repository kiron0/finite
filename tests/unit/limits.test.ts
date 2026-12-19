import { expect, test } from "vitest"
import {
  LimitError,
  subsetConstruction,
} from "../../src/lib/automata/algorithms"
import { simulate } from "../../src/lib/automata/engine/simulate"
import { validateMachine } from "../../src/lib/automata/validation"
import type { Automaton } from "../../src/types/automata"

function large(states: number, perState: number): Automaton {
  const alphabet = Array.from({ length: perState }, (_, i) => `s${i}`)
  return {
    id: "large",
    name: "large",
    type: "dfa",
    alphabet,
    initialStateId: "q0",
    states: Array.from({ length: states }, (_, i) => ({
      id: `q${i}`,
      label: `q${i}`,
      isAccepting: i % 2 === 0,
      position: { x: i * 10, y: 0 },
    })),
    transitions: Array.from({ length: states }, (_, i) =>
      alphabet.map((symbol, j) => ({
        id: `t${i}-${j}`,
        from: `q${i}`,
        to: `q${(i * 7 + j) % states}`,
        symbol,
      })),
    ).flat(),
  }
}

test("benchmarks a 500-state, 5000-transition machine on 10000 tokens", () => {
  const machine = large(500, 10)
  const tokens = Array.from({ length: 10_000 }, (_, i) => `s${i % 10}`)
  const started = performance.now()
  expect(validateMachine(machine, { tokenMode: true }).isValid).toBe(true)
  const result = simulate(machine, tokens)
  const elapsed = performance.now() - started
  expect(result.status === "accepted" || result.status === "rejected").toBe(
    true,
  )
  expect(result.steps).toHaveLength(10_001)
  expect(elapsed).toBeLessThan(3000)
})

test("resource limits report inconclusive results instead of guessing", () => {
  expect(simulate(large(501, 1), []).status).toBe("limit-exceeded")
  expect(simulate(large(2, 1), Array(10_001).fill("s0")).status).toBe(
    "limit-exceeded",
  )
  const nfa: Automaton = {
    ...large(12, 2),
    type: "nfa",
    transitions: [
      ...large(12, 2).transitions,
      ...Array.from({ length: 12 }, (_, i) => ({
        id: `x${i}`,
        from: `q${i}`,
        to: `q${(i + 1) % 12}`,
        symbol: "s0",
      })),
    ],
  }
  expect(() => subsetConstruction(nfa, { limit: 3 })).toThrow(LimitError)
})
