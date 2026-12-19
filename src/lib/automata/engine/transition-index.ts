import type { Transition } from "@/types/automata"
import { normalizeSymbol } from "./tokenize"

export type TransitionIndex = Map<string, Map<string | null, Transition[]>>

export function indexTransitions(
  transitions: readonly Transition[],
): TransitionIndex {
  const result: TransitionIndex = new Map()
  for (const transition of transitions) {
    const symbol =
      transition.symbol === null ? null : normalizeSymbol(transition.symbol)
    const outgoing =
      result.get(transition.from) ?? new Map<string | null, Transition[]>()
    const bucket = outgoing.get(symbol) ?? []
    bucket.push(transition)
    outgoing.set(symbol, bucket)
    result.set(transition.from, outgoing)
  }
  return result
}
