import type { Automaton, Transition } from "@/types/automata"
import { normalizeSymbol } from "../engine/tokenize"
import { withLayout } from "../layout"
import {
  alphabetOf,
  DeterminismError,
  labelMap,
  setLabel,
  uniqueLabels,
} from "./shared"

interface SplitStep {
  splitter: string
  symbol: string
  block: string
  into: [string, string]
}

export interface MinimizeResult {
  machine: Automaton
  mapping: { state: string; label: string; block: string; blockLabel: string }[]
  initial: string[]
  partitions: string[]
  steps: SplitStep[]
  before: number
  after: number
  unreachable: string[]
  completed: boolean
}

export function minimizeDfa(source: Automaton): MinimizeResult {
  if (
    source.transitions.some((edge) => edge.symbol === null) ||
    !source.initialStateId ||
    !source.states.some((state) => state.id === source.initialStateId)
  )
    throw new DeterminismError()
  const startId = source.initialStateId
  const alphabet = alphabetOf(source)
  const ids = new Set(source.states.map((state) => state.id))
  let sink = "__sink"
  while (ids.has(sink)) sink += "_"
  const labels = labelMap(source)
  const delta = new Map<string, Map<string, string>>()
  for (const state of source.states) delta.set(state.id, new Map())
  for (const edge of source.transitions) {
    if (!ids.has(edge.from) || !ids.has(edge.to) || edge.symbol === null)
      continue
    const symbol = normalizeSymbol(edge.symbol)
    const row = delta.get(edge.from)!
    if (row.has(symbol) && row.get(symbol) !== edge.to)
      throw new DeterminismError()
    row.set(symbol, edge.to)
  }
  let completed = false
  for (const row of delta.values())
    for (const symbol of alphabet)
      if (!row.has(symbol)) {
        row.set(symbol, sink)
        completed = true
      }
  if (completed) {
    delta.set(sink, new Map(alphabet.map((symbol) => [symbol, sink])))
    let label = "∅"
    const used = new Set(labels.values())
    while (used.has(label)) label += "′"
    labels.set(sink, label)
  }
  const accept = new Set(
    source.states.filter((state) => state.isAccepting).map((state) => state.id),
  )
  const order = new Map(
    [...source.states.map((state) => state.id), sink].map((id, i) => [id, i]),
  )

  const reachable = new Set([startId])
  const queue = [startId]
  while (queue.length) {
    const current = queue.shift()!
    for (const next of delta.get(current)?.values() ?? [])
      if (!reachable.has(next)) {
        reachable.add(next)
        queue.push(next)
      }
  }
  const unreachable = source.states
    .filter((state) => !reachable.has(state.id))
    .map((state) => state.label)

  const sortBlock = (block: Set<string>) =>
    [...block].sort((a, b) => (order.get(a) ?? 0) - (order.get(b) ?? 0))
  const name = (block: Set<string>) => setLabel(sortBlock(block), labels)

  const finals = new Set([...reachable].filter((id) => accept.has(id)))
  const others = new Set([...reachable].filter((id) => !accept.has(id)))
  let partition = [finals, others].filter((block) => block.size > 0)
  const initial = partition.map(name)
  const work: Set<string>[] =
    partition.length === 2
      ? [finals.size <= others.size ? finals : others]
      : [...partition]

  const inverse = new Map<string, Map<string, string[]>>()
  for (const symbol of alphabet) inverse.set(symbol, new Map())
  for (const state of reachable)
    for (const [symbol, target] of delta.get(state) ?? []) {
      const bucket = inverse.get(symbol)!
      bucket.set(target, [...(bucket.get(target) ?? []), state])
    }

  const steps: SplitStep[] = []
  while (work.length) {
    const splitter = work.pop()!
    const splitterName = name(splitter)
    for (const symbol of alphabet) {
      const predecessors = new Set<string>()
      for (const target of splitter)
        for (const state of inverse.get(symbol)?.get(target) ?? [])
          predecessors.add(state)
      if (!predecessors.size) continue
      const next: Set<string>[] = []
      for (const block of partition) {
        const inside = new Set([...block].filter((id) => predecessors.has(id)))
        const outside = new Set(
          [...block].filter((id) => !predecessors.has(id)),
        )
        if (!inside.size || !outside.size) {
          next.push(block)
          continue
        }
        next.push(inside, outside)
        steps.push({
          splitter: splitterName,
          symbol,
          block: name(block),
          into: [name(inside), name(outside)],
        })
        const position = work.indexOf(block)
        if (position >= 0) work.splice(position, 1, inside, outside)
        else work.push(inside.size <= outside.size ? inside : outside)
      }
      partition = next
    }
  }

  partition.sort(
    (a, b) =>
      Number(b.has(startId)) - Number(a.has(startId)) ||
      Math.min(...[...a].map((id) => order.get(id) ?? 0)) -
        Math.min(...[...b].map((id) => order.get(id) ?? 0)),
  )
  const blockOf = new Map<string, number>()
  partition.forEach((block, i) => block.forEach((id) => blockOf.set(id, i)))
  const blockLabel = (block: Set<string>) =>
    block.size === 1
      ? (labels.get([...block][0]) ?? [...block][0])
      : name(block)
  const transitions: Transition[] = []
  partition.forEach((block, i) => {
    const representative = sortBlock(block)[0]
    for (const symbol of alphabet) {
      const target = delta.get(representative)?.get(symbol)
      if (target === undefined) continue
      transitions.push({
        id: `m${i}-${transitions.length}`,
        from: `m${i}`,
        to: `m${blockOf.get(target)}`,
        symbol,
      })
    }
  })
  const machine = withLayout({
    id: `${source.id}-min`,
    name: source.name,
    type: "dfa",
    alphabet,
    initialStateId: "m0",
    states: uniqueLabels(
      partition.map((block, i) => ({
        id: `m${i}`,
        label: blockLabel(block),
        isAccepting: [...block].some((id) => accept.has(id)),
        position: { x: 0, y: 0 },
      })),
    ),
    transitions,
  })
  return {
    machine,
    mapping: [...reachable]
      .sort((a, b) => (order.get(a) ?? 0) - (order.get(b) ?? 0))
      .map((state) => {
        return {
          state,
          label: labels.get(state) ?? state,
          block: `m${blockOf.get(state)}`,
          blockLabel: machine.states[blockOf.get(state)!].label,
        }
      }),
    initial,
    partitions: partition.map(name),
    steps,
    before: source.states.length,
    after: partition.length,
    unreachable,
    completed,
  }
}
