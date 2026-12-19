import type { Automaton } from "@/types/automata"
import { graphIndex, reachable } from "../validation/reachability"
import { acceptingSet, validTransitions } from "./shared"
import { shortestAccepted } from "./shortest-word"

export function stronglyConnected(
  nodes: readonly string[],
  graph: ReadonlyMap<string, readonly string[]>,
) {
  let counter = 0
  const index = new Map<string, number>()
  const low = new Map<string, number>()
  const stack: string[] = []
  const onStack = new Set<string>()
  const components: string[][] = []
  for (const root of nodes) {
    if (index.has(root)) continue
    const frames: { node: string; next: number }[] = [{ node: root, next: 0 }]
    index.set(root, counter)
    low.set(root, counter++)
    stack.push(root)
    onStack.add(root)
    while (frames.length) {
      const frame = frames[frames.length - 1]
      const children = graph.get(frame.node) ?? []
      if (frame.next < children.length) {
        const child = children[frame.next++]
        if (!index.has(child)) {
          index.set(child, counter)
          low.set(child, counter++)
          stack.push(child)
          onStack.add(child)
          frames.push({ node: child, next: 0 })
        } else if (onStack.has(child))
          low.set(frame.node, Math.min(low.get(frame.node)!, index.get(child)!))
        continue
      }
      frames.pop()
      const parent = frames[frames.length - 1]
      if (parent)
        low.set(
          parent.node,
          Math.min(low.get(parent.node)!, low.get(frame.node)!),
        )
      if (low.get(frame.node) === index.get(frame.node)) {
        const component: string[] = []
        let member: string | undefined
        do {
          member = stack.pop()!
          onStack.delete(member)
          component.push(member)
        } while (member !== frame.node)
        components.push(component)
      }
    }
  }
  return components
}

export function analyze(machine: Automaton) {
  const transitions = validTransitions(machine)
  const ids = machine.states.map((state) => state.id)
  const accept = acceptingSet(machine)
  const forward = graphIndex(transitions)
  const backward = graphIndex(transitions, true)
  const fromStart = machine.initialStateId
    ? reachable(forward, [machine.initialStateId])
    : new Set<string>()
  const productive = reachable(backward, accept)
  const useful = new Set(
    ids.filter((id) => fromStart.has(id) && productive.has(id)),
  )
  const components = stronglyConnected(ids, forward)
  const componentOf = new Map<string, number>()
  components.forEach((component, i) =>
    component.forEach((id) => componentOf.set(id, i)),
  )
  const infinite = transitions.some(
    (edge) =>
      edge.symbol !== null &&
      useful.has(edge.from) &&
      useful.has(edge.to) &&
      componentOf.get(edge.from) === componentOf.get(edge.to),
  )
  const epsilon = graphIndex(transitions.filter((edge) => edge.symbol === null))
  const epsilonCycle = stronglyConnected(ids, epsilon).some(
    (component) =>
      component.length > 1 ||
      (epsilon.get(component[0]) ?? []).includes(component[0]),
  )
  const sinks = machine.states
    .filter(
      (state) =>
        !state.isAccepting &&
        transitions
          .filter((edge) => edge.from === state.id)
          .every((edge) => edge.to === state.id),
    )
    .map((state) => state.id)
  const shortest = shortestAccepted(machine)
  return {
    reachable: ids.filter((id) => fromStart.has(id)),
    unreachable: ids.filter((id) => !fromStart.has(id)),
    productive: ids.filter((id) => productive.has(id)),
    nonproductive: ids.filter((id) => !productive.has(id)),
    isolated: ids.filter((id) => !forward.has(id) && !backward.has(id)),
    sinks,
    components: components.filter(
      (component) =>
        component.length > 1 ||
        (forward.get(component[0]) ?? []).includes(component[0]),
    ),
    epsilonCycle,
    empty: shortest === null,
    shortest,
    infinite: shortest !== null && infinite,
  }
}
