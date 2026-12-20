import type { Automaton, Transition } from "@/types/automata"
import {
  acceptingSet,
  alphabetOf,
  closure,
  indexOf,
  labelMap,
  LimitError,
  move,
  setLabel,
  sortedIds,
} from "./shared"

export interface ClosureRow {
  state: string
  label: string
  closure: string[]
  closureLabel: string
  accepting: boolean
}

function epsilonClosureTable(source: Automaton): ClosureRow[] {
  const index = indexOf(source)
  const accept = acceptingSet(source)
  const labels = labelMap(source)
  const order = new Map(source.states.map((state, i) => [state.id, i]))
  return source.states.map((state) => {
    const ids = sortedIds(closure([state.id], index), order)
    return {
      state: state.id,
      label: state.label,
      closure: ids,
      closureLabel: setLabel(ids, labels),
      accepting: ids.some((id) => accept.has(id)),
    }
  })
}

export function removeEpsilon(source: Automaton, transitionLimit = Infinity) {
  const index = indexOf(source)
  const alphabet = alphabetOf(source)
  const table = epsilonClosureTable(source)
  const closures = new Map(table.map((row) => [row.state, row.closure]))
  const transitions: Transition[] = []
  for (const state of source.states) {
    const reach = closures.get(state.id) ?? [state.id]
    for (const symbol of alphabet) {
      const targets = closure(move(reach, symbol, index), index)
      for (const target of source.states)
        if (targets.has(target.id)) {
          if (transitions.length >= transitionLimit) throw new LimitError()
          transitions.push({
            id: `t${transitions.length}`,
            from: state.id,
            to: target.id,
            symbol,
          })
        }
    }
  }
  const accepting = new Set(
    table.filter((row) => row.accepting).map((row) => row.state),
  )
  const machine: Automaton = {
    ...source,
    id: `${source.id}-nfa`,
    type: "nfa",
    alphabet,
    states: source.states.map((state) => ({
      ...state,
      isAccepting: accepting.has(state.id),
    })),
    transitions,
  }
  return { machine, closures: table }
}
