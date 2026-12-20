import type { Automaton, Transition } from "@/types/automata"
import { withLayout } from "../layout"
import { alphabetOf, LimitError, limits } from "./shared"
import { determinize } from "./subset-construction"

export type ProductOperation =
  "union" | "intersection" | "difference" | "symmetric-difference"

const accepts: Record<ProductOperation, (a: boolean, b: boolean) => boolean> = {
  union: (a, b) => a || b,
  intersection: (a, b) => a && b,
  difference: (a, b) => a && !b,
  "symmetric-difference": (a, b) => a !== b,
}

type Dfa = {
  start: string
  accept: Set<string>
  delta: Map<string, Map<string, string>>
  labels: Map<string, string>
}

function tables(machine: Automaton): Dfa {
  const delta = new Map<string, Map<string, string>>()
  for (const state of machine.states) delta.set(state.id, new Map())
  for (const edge of machine.transitions)
    if (edge.symbol !== null) delta.get(edge.from)?.set(edge.symbol, edge.to)
  return {
    start: machine.initialStateId!,
    accept: new Set(
      machine.states.filter((s) => s.isAccepting).map((s) => s.id),
    ),
    delta,
    labels: new Map(machine.states.map((s) => [s.id, s.label])),
  }
}

export function pairSearch(
  a: Automaton,
  b: Automaton,
  visit: (
    pair: [string, string],
    word: () => string[],
    dfa: [Dfa, Dfa],
  ) => boolean | void,
) {
  const alphabet = alphabetOf(a, b)
  const left = tables(determinize(a, alphabet))
  const right = tables(determinize(b, alphabet))
  const start: [string, string] = [left.start, right.start]
  const key = (pair: [string, string]) => JSON.stringify(pair)
  const parent = new Map<
    string,
    { from: string | null; symbol: string | null }
  >()
  parent.set(key(start), { from: null, symbol: null })
  const queue: [string, string][] = [start]
  const order: [string, string][] = []
  const edges: { from: string; to: string; symbol: string }[] = []
  const wordOf = (pair: [string, string]) => {
    const word: string[] = []
    let current: string | null = key(pair)
    while (current) {
      const entry: { from: string | null; symbol: string | null } =
        parent.get(current)!
      if (entry.symbol !== null) word.push(entry.symbol)
      current = entry.from
    }
    return word.reverse()
  }
  while (queue.length) {
    const pair = queue.shift()!
    order.push(pair)
    if (visit(pair, () => wordOf(pair), [left, right]) === true)
      return { alphabet, order, edges, left, right, stopped: pair }
    for (const symbol of alphabet) {
      const next: [string, string] = [
        left.delta.get(pair[0])!.get(symbol)!,
        right.delta.get(pair[1])!.get(symbol)!,
      ]
      edges.push({ from: key(pair), to: key(next), symbol })
      if (parent.has(key(next))) continue
      if (parent.size >= limits.productStates) throw new LimitError()
      parent.set(key(next), { from: key(pair), symbol })
      queue.push(next)
    }
  }
  return { alphabet, order, edges, left, right, stopped: null }
}

export function product(
  a: Automaton,
  b: Automaton,
  operation: ProductOperation,
): Automaton {
  const search = pairSearch(a, b, () => undefined)
  const ids = new Map(
    search.order.map((pair, i) => [JSON.stringify(pair), `p${i}`]),
  )
  const transitions: Transition[] = search.edges.map((edge, i) => ({
    id: `p-${i}`,
    from: ids.get(edge.from)!,
    to: ids.get(edge.to)!,
    symbol: edge.symbol,
  }))
  return withLayout({
    id: `${a.id}-${operation}-${b.id}`,
    name: `${a.name} ${operation} ${b.name}`,
    type: "dfa",
    alphabet: search.alphabet,
    initialStateId: "p0",
    states: search.order.map((pair, i) => ({
      id: `p${i}`,
      label: `(${search.left.labels.get(pair[0])}, ${search.right.labels.get(pair[1])})`,
      isAccepting: accepts[operation](
        search.left.accept.has(pair[0]),
        search.right.accept.has(pair[1]),
      ),
      position: { x: 0, y: 0 },
    })),
    transitions,
  })
}
