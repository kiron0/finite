import type { Automaton } from "@/types/automata"
import {
  acceptingSet,
  alphabetOf,
  closure,
  indexOf,
  LimitError,
  limits,
  move,
} from "./shared"

export function shortestAccepted(machine: Automaton): string[] | null {
  if (
    !machine.initialStateId ||
    !machine.states.some((state) => state.id === machine.initialStateId)
  )
    return null
  const index = indexOf(machine)
  const accept = acceptingSet(machine)
  const alphabet = alphabetOf(machine)
  const key = (states: Set<string>) => JSON.stringify([...states].sort())
  const start = closure([machine.initialStateId], index)
  const seen = new Map<string, string[]>([[key(start), []]])
  const queue = [start]
  while (queue.length) {
    const current = queue.shift()!
    const word = seen.get(key(current))!
    if ([...current].some((id) => accept.has(id))) return word
    for (const symbol of alphabet) {
      const next = closure(move(current, symbol, index), index)
      if (!next.size || seen.has(key(next))) continue
      if (seen.size >= limits.subsets) throw new LimitError()
      seen.set(key(next), [...word, symbol])
      queue.push(next)
    }
  }
  return null
}

export function isEmptyLanguage(machine: Automaton) {
  return shortestAccepted(machine) === null
}
