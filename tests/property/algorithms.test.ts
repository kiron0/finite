import * as fc from "fast-check"
import { expect, test } from "vitest"
import {
  complement,
  equivalence,
  minimizeDfa,
  removeEpsilon,
  subsetConstruction,
} from "../../src/lib/automata/algorithms"
import { epsilonClosure } from "../../src/lib/automata/engine/epsilon-closure"
import { simulate } from "../../src/lib/automata/engine/simulate"
import { indexTransitions } from "../../src/lib/automata/engine/transition-index"
import { parseProject } from "../../src/lib/automata/validation/schema"
import { machineArbitrary, wordArbitrary } from "../fixtures/machines"

const accepts = (machine: Parameters<typeof simulate>[0], word: string[]) =>
  simulate(machine, word, { strict: false }).accepted
const runs = { numRuns: 120 }

test("an NFA and its DFA accept the same words", () => {
  fc.assert(
    fc.property(machineArbitrary(), wordArbitrary, (machine, word) => {
      const dfa = subsetConstruction(machine).machine
      expect(accepts(dfa, word)).toBe(accepts(machine, word))
      expect(equivalence(machine, dfa).equivalent).toBe(true)
    }),
    runs,
  )
})

test("minimization preserves the language and never grows a complete reachable DFA", () => {
  fc.assert(
    fc.property(machineArbitrary(), wordArbitrary, (machine, word) => {
      const dfa = subsetConstruction(machine).machine
      const minimal = minimizeDfa(dfa)
      expect(accepts(minimal.machine, word)).toBe(accepts(dfa, word))
      expect(minimal.after).toBeLessThanOrEqual(dfa.states.length)
      expect(equivalence(minimal.machine, dfa).equivalent).toBe(true)
    }),
    runs,
  )
})

test("removing ε-transitions preserves the language", () => {
  fc.assert(
    fc.property(
      machineArbitrary(["epsilon-nfa"]),
      wordArbitrary,
      (machine, word) => {
        expect(accepts(removeEpsilon(machine).machine, word)).toBe(
          accepts(machine, word),
        )
      },
    ),
    runs,
  )
})

test("double complement preserves the language", () => {
  fc.assert(
    fc.property(machineArbitrary(), (machine) => {
      expect(
        equivalence(complement(complement(machine)), machine).equivalent,
      ).toBe(true)
    }),
    runs,
  )
})

test("serializing and importing preserves behavior", () => {
  fc.assert(
    fc.property(machineArbitrary(), wordArbitrary, (machine, word) => {
      const now = new Date().toISOString()
      const parsed = parseProject(
        JSON.stringify({
          schemaVersion: 1,
          machine,
          createdAt: now,
          updatedAt: now,
        }),
      )
      expect(parsed.ok).toBe(true)
      if (parsed.ok)
        expect(accepts(parsed.project.machine, word)).toBe(
          accepts(machine, word),
        )
    }),
    runs,
  )
})

test("a machine is equivalent to itself", () => {
  fc.assert(
    fc.property(machineArbitrary(), (machine) => {
      expect(equivalence(machine, machine).equivalent).toBe(true)
    }),
    runs,
  )
})

test("ε-closure is idempotent", () => {
  fc.assert(
    fc.property(machineArbitrary(["epsilon-nfa"]), (machine) => {
      const index = indexTransitions(machine.transitions)
      const once = epsilonClosure(["q0"], index).states
      expect(epsilonClosure(once, index).states).toEqual(once)
    }),
    runs,
  )
})

test("reported counterexamples distinguish the machines", () => {
  fc.assert(
    fc.property(machineArbitrary(), machineArbitrary(), (a, b) => {
      const result = equivalence(a, b)
      if (result.counterexample)
        expect(accepts(a, result.counterexample)).not.toBe(
          accepts(b, result.counterexample),
        )
    }),
    runs,
  )
})
