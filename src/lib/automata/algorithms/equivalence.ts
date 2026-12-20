import type { Automaton } from "@/types/automata"
import { pairSearch } from "./product"

export interface EquivalenceResult {
  equivalent: boolean
  counterexample: string[] | null
  acceptedBy: "first" | "second" | null
  alphabet: string[]
  pairsExplored: number
}

export function equivalence(a: Automaton, b: Automaton): EquivalenceResult {
  let acceptedBy: "first" | "second" | null = null
  let counterexample: string[] | null = null
  const search = pairSearch(a, b, (pair, word, [left, right]) => {
    const inA = left.accept.has(pair[0])
    const inB = right.accept.has(pair[1])
    if (inA === inB) return
    acceptedBy = inA ? "first" : "second"
    counterexample = word()
    return true
  })
  return {
    equivalent: counterexample === null,
    counterexample,
    acceptedBy,
    alphabet: search.alphabet,
    pairsExplored: search.order.length,
  }
}

export function inclusion(a: Automaton, b: Automaton) {
  let counterexample: string[] | null = null
  pairSearch(a, b, (pair, word, [left, right]) => {
    if (left.accept.has(pair[0]) && !right.accept.has(pair[1])) {
      counterexample = word()
      return true
    }
  })
  return { included: counterexample === null, counterexample }
}
