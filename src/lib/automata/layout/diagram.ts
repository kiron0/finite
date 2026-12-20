import type { Automaton, Transition } from "@/types/automata"
import {
  edgePath,
  labelGlyph,
  loopAngle,
  loopPath,
  shortLabel,
  stateRadius,
  type Point,
} from "./geometry"

function center(position: Point) {
  return { x: position.x + stateRadius, y: position.y + stateRadius }
}

// The editor supplies temporary positions during a drag. Exports always use the saved model.
export function diagramLayout(
  machine: Automaton,
  positions?: ReadonlyMap<string, Point>,
) {
  const centers = new Map(
    machine.states.map((state) => [
      state.id,
      center(positions?.get(state.id) ?? state.position),
    ]),
  )
  const groups = new Map<string, Transition[]>()
  const neighbors = new Map<string, Set<string>>()
  for (const edge of machine.transitions) {
    if (!centers.has(edge.from) || !centers.has(edge.to)) continue
    const key = JSON.stringify([edge.from, edge.to])
    const group = groups.get(key)
    if (group) group.push(edge)
    else groups.set(key, [edge])
    if (edge.from !== edge.to) {
      neighbors.set(
        edge.from,
        (neighbors.get(edge.from) ?? new Set()).add(edge.to),
      )
      neighbors.set(
        edge.to,
        (neighbors.get(edge.to) ?? new Set()).add(edge.from),
      )
    }
  }
  const edges = []
  for (const [key, transitions] of groups) {
    const { from, to } = transitions[0]
    const symbols = transitions.map((edge) => edge.symbol ?? "ε")
    const label = [...new Set(symbols)].join(", ")
    const shown = shortLabel(label)
    const width = shown.length * labelGlyph
    const start = centers.get(from)!
    const geometry =
      from === to
        ? loopPath(
            start,
            loopAngle(
              start,
              [...(neighbors.get(from) ?? [])].map((id) => centers.get(id)!),
              machine.initialStateId === from,
            ),
            width,
          )
        : edgePath(
            start,
            centers.get(to)!,
            groups.has(JSON.stringify([to, from])),
            width,
          )
    if (!geometry) continue
    edges.push({ key, from, to, transitions, label, shown, geometry })
  }
  return { centers, edges }
}
export type Diagram = ReturnType<typeof diagramLayout>
