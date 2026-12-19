import type { Automaton } from "@/types/automata"
import type { SimulationStep } from "@/types/simulation"

// A visit is identified by both state and input position. NFA branches may
// merge at the same visit, but consuming a self-loop always creates a new one.
function visit(position: number, state: string) {
  return JSON.stringify([position, state])
}

export function runtimeGraph(
  machine: Automaton,
  steps: SimulationStep[],
  position: number,
  compact = false,
  overview = false,
) {
  const states: Automaton["states"] = []
  const transitions: Automaton["transitions"] = []
  const active: string[] = []
  const traversed: string[] = []
  const stateIndex = new Map(machine.states.map((s) => [s.id, s]))
  const edges = new Map(machine.transitions.map((e) => [e.id, e]))
  // Keep long traces legible. Seeking moves the window without re-simulating.
  let start = overview ? 0 : Math.max(0, position - (compact ? 3 : 5))
  let count = 0
  for (let i = position; i >= start; i--) {
    count += steps[i].currentStates.length
    if (count > 120 && i < position - 1) {
      start = i + 1
      break
    }
  }
  for (let i = start; i <= position; i++) {
    const step = steps[i]
    const laneCount = step.currentStates.length
    for (const [row, state] of step.currentStates.entries()) {
      const original = stateIndex.get(state)!
      const id = visit(i, state)
      // For small deterministic machines give each state a stable lane.
      const y =
        machine.type === "dfa" && machine.states.length <= 4
          ? machine.states.indexOf(original) * 100
          : (row - (laneCount - 1) / 2) * 128
      states.push({
        ...original,
        id,
        position: { x: (i - start) * (compact ? 96 : 150), y },
      })
      if (i === position) active.push(id)
    }
    function connect(edgeId: string, sourcePosition: number) {
      const edge = edges.get(edgeId)!
      const id = visit(i, edge.id)
      transitions.push({
        ...edge,
        id,
        from: visit(sourcePosition, edge.from),
        to: visit(i, edge.to),
      })
      if (i === position) traversed.push(id)
    }
    if (i > start) for (const id of step.transitionIds) connect(id, i - 1)
    for (const id of step.epsilonTransitionIds) connect(id, i)
  }
  const graph: Automaton = {
    ...machine,
    states,
    transitions,
    initialStateId:
      start === 0 && machine.initialStateId
        ? visit(0, machine.initialStateId)
        : null,
  }
  return { graph, active, traversed, start }
}
