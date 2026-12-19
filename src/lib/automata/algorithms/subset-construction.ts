import type { Automaton, Transition } from "@/types/automata"
import { withLayout } from "../layout"
import {
  acceptingSet,
  alphabetOf,
  closure,
  indexOf,
  labelMap,
  letterName,
  LimitError,
  limits,
  move,
  setLabel,
  sortedIds,
} from "./shared"

export interface SubsetRow {
  id: string
  label: string
  states: string[]
  stateLabel: string
  accepting: boolean
}

export interface SubsetStep {
  from: string
  symbol: string
  to: string
  created: boolean
}

export interface SubsetResult {
  machine: Automaton
  subsets: SubsetRow[]
  steps: SubsetStep[]
}

export function subsetConstruction(
  source: Automaton,
  options: { alphabet?: string[]; limit?: number } = {},
): SubsetResult {
  const alphabet = options.alphabet ?? alphabetOf(source)
  const limit = options.limit ?? limits.subsets
  const index = indexOf(source)
  const accept = acceptingSet(source)
  const labels = labelMap(source)
  const order = new Map(source.states.map((state, i) => [state.id, i]))
  const known = new Map<string, SubsetRow>()
  const queue: SubsetRow[] = []
  const steps: SubsetStep[] = []
  const transitions: Transition[] = []

  function intern(states: Set<string>) {
    const ids = sortedIds(states, order)
    const key = JSON.stringify(ids)
    const existing = known.get(key)
    if (existing) return { row: existing, created: false }
    if (known.size >= limit) throw new LimitError()
    const row: SubsetRow = {
      id: `d${known.size}`,
      label: letterName(known.size),
      states: ids,
      stateLabel: setLabel(ids, labels),
      accepting: ids.some((id) => accept.has(id)),
    }
    known.set(key, row)
    queue.push(row)
    return { row, created: true }
  }

  const start = intern(
    source.initialStateId &&
      source.states.some((state) => state.id === source.initialStateId)
      ? closure([source.initialStateId], index)
      : new Set<string>(),
  ).row

  for (let cursor = 0; cursor < queue.length; cursor++) {
    const current = queue[cursor]
    for (const symbol of alphabet) {
      const target = closure(move(current.states, symbol, index), index)
      const { row, created } = intern(target)
      steps.push({ from: current.id, symbol, to: row.id, created })
      transitions.push({
        id: `${current.id}-${transitions.length}`,
        from: current.id,
        to: row.id,
        symbol,
      })
    }
  }

  const subsets = [...known.values()]
  const machine = withLayout({
    id: `${source.id}-dfa`,
    name: source.name,
    type: "dfa",
    alphabet,
    initialStateId: start.id,
    states: subsets.map((row) => ({
      id: row.id,
      label: row.label,
      isAccepting: row.accepting,
      position: { x: 0, y: 0 },
    })),
    transitions,
  })
  return { machine, subsets, steps }
}

export function determinize(source: Automaton, alphabet?: string[]) {
  return subsetConstruction(source, { alphabet }).machine
}
