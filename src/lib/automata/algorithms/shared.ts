import type { Automaton } from "@/types/automata"
import { epsilonClosure } from "../engine/epsilon-closure"
import { normalizeSymbol } from "../engine/tokenize"
import {
  indexTransitions,
  type TransitionIndex,
} from "../engine/transition-index"

export const limits = {
  subsets: 5000,
  productStates: 5000,
}

export class LimitError extends Error {
  constructor() {
    super("limit-exceeded")
    this.name = "LimitError"
  }
}

export class DeterminismError extends Error {
  constructor() {
    super("not-deterministic")
    this.name = "DeterminismError"
  }
}

export function alphabetOf(...machines: Automaton[]) {
  const seen = new Set<string>()
  const result: string[] = []
  for (const machine of machines)
    for (const raw of machine.alphabet) {
      const symbol = normalizeSymbol(raw)
      if (!symbol || symbol === "ε" || seen.has(symbol)) continue
      seen.add(symbol)
      result.push(symbol)
    }
  return result
}

export function acceptingSet(machine: Automaton) {
  return new Set(
    machine.states
      .filter((state) => state.isAccepting)
      .map((state) => state.id),
  )
}

export function validTransitions(machine: Automaton) {
  const ids = new Set(machine.states.map((state) => state.id))
  return machine.transitions.filter(
    (edge) =>
      ids.has(edge.from) &&
      ids.has(edge.to) &&
      (edge.symbol !== null || machine.type === "epsilon-nfa"),
  )
}

export function indexOf(machine: Automaton) {
  return indexTransitions(validTransitions(machine))
}

export function closure(seed: Iterable<string>, index: TransitionIndex) {
  return epsilonClosure(seed, index).states
}

export function move(
  states: Iterable<string>,
  symbol: string,
  index: TransitionIndex,
) {
  const result = new Set<string>()
  for (const state of states)
    for (const edge of index.get(state)?.get(symbol) ?? []) result.add(edge.to)
  return result
}

export function sortedIds(
  states: Iterable<string>,
  order: Map<string, number>,
) {
  return [...states].sort(
    (a, b) => (order.get(a) ?? 0) - (order.get(b) ?? 0) || a.localeCompare(b),
  )
}

export function letterName(index: number) {
  let name = ""
  let value = index
  do {
    name = String.fromCharCode(65 + (value % 26)) + name
    value = Math.floor(value / 26) - 1
  } while (value >= 0)
  return name
}

export function labelMap(machine: Automaton) {
  return new Map(machine.states.map((state) => [state.id, state.label]))
}

export function setLabel(ids: readonly string[], labels: Map<string, string>) {
  return ids.length
    ? `{${ids.map((id) => labels.get(id) ?? id).join(", ")}}`
    : "∅"
}

export function uniqueLabels<T extends { label: string }>(states: T[]) {
  const used = new Set<string>()
  return states.map((state) => {
    let label = state.label
    while (used.has(label)) label = `${label}′`
    used.add(label)
    return label === state.label ? state : { ...state, label }
  })
}
