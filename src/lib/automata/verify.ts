import type { Automaton } from "@/types/automata"
import { equivalence } from "./algorithms"
import { LimitError } from "./algorithms/shared"
import { simulate } from "./engine/simulate"
import { normalizeSymbol } from "./engine/tokenize"
import { validateMachine } from "./validation"

export function verifySolution(
  candidate: Automaton,
  problem: {
    type: Automaton["type"]
    alphabet: string[]
    reference: Automaton
    samples: { input: string[]; expected: boolean }[]
    hidden: string[][]
  },
) {
  const valid = validateMachine(candidate, { strict: false }).isValid
  const samples = problem.samples.map((test) => ({
    ...test,
    actual: valid
      ? simulate(candidate, test.input, { strict: false }).accepted
      : null,
  }))
  const hiddenPassed = problem.hidden.filter(
    (word) =>
      valid &&
      simulate(candidate, word, { strict: false }).accepted ===
        simulate(problem.reference, word, { strict: false }).accepted,
  ).length
  if (!valid)
    return {
      status: "invalid" as const,
      samples,
      hiddenPassed,
      counterexample: null,
    }
  const alphabet = new Set(problem.alphabet.map(normalizeSymbol))
  const extra = candidate.alphabet.filter(
    (symbol) => !alphabet.has(normalizeSymbol(symbol)),
  )
  if (extra.length)
    return {
      status: "alphabet" as const,
      samples,
      hiddenPassed,
      counterexample: null,
    }
  try {
    const result = equivalence(candidate, problem.reference)
    return {
      status: result.equivalent ? ("correct" as const) : ("wrong" as const),
      samples,
      hiddenPassed,
      counterexample: result.counterexample,
      shouldAccept: result.acceptedBy === "second",
    }
  } catch (error) {
    if (error instanceof LimitError)
      return {
        status: "limit" as const,
        samples,
        hiddenPassed,
        counterexample: null,
      }
    throw error
  }
}
