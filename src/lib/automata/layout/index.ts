import type { Automaton, Position } from "@/types/automata"

export function layeredLayout(
  machine: Pick<Automaton, "states" | "transitions" | "initialStateId">,
  spacing = { x: 170, y: 130 },
): Map<string, Position> {
  const outgoing = new Map<string, string[]>()
  for (const edge of machine.transitions) {
    const list = outgoing.get(edge.from) ?? []
    if (edge.from !== edge.to) list.push(edge.to)
    outgoing.set(edge.from, list)
  }
  const layer = new Map<string, number>()
  const roots = [
    ...(machine.initialStateId ? [machine.initialStateId] : []),
    ...machine.states.map((state) => state.id),
  ]
  for (const root of roots) {
    if (layer.has(root)) continue
    const base = layer.size ? Math.max(...layer.values()) + 1 : 0
    layer.set(root, base)
    const queue = [root]
    while (queue.length) {
      const current = queue.shift()!
      for (const next of outgoing.get(current) ?? []) {
        if (layer.has(next)) continue
        layer.set(next, (layer.get(current) ?? 0) + 1)
        queue.push(next)
      }
    }
  }
  const columns = new Map<number, string[]>()
  for (const state of machine.states) {
    const column = layer.get(state.id) ?? 0
    columns.set(column, [...(columns.get(column) ?? []), state.id])
  }
  const positions = new Map<string, Position>()
  for (const [column, ids] of columns)
    ids.forEach((id, row) =>
      positions.set(id, {
        x: column * spacing.x,
        y: (row - (ids.length - 1) / 2) * spacing.y,
      }),
    )
  return positions
}

export function withLayout<T extends Automaton>(machine: T): T {
  const positions = layeredLayout(machine)
  return {
    ...machine,
    states: machine.states.map((state) => ({
      ...state,
      position: positions.get(state.id) ?? state.position,
    })),
  }
}
