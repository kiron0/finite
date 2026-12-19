import type { Transition } from "@/types/automata"

export function graphIndex(
  transitions: readonly Transition[],
  reverse = false,
) {
  const graph = new Map<string, string[]>()
  for (const edge of transitions) {
    const [source, destination] = reverse
      ? [edge.to, edge.from]
      : [edge.from, edge.to]
    const targets = graph.get(source) ?? []
    targets.push(destination)
    graph.set(source, targets)
  }
  return graph
}

export function reachable(
  graph: ReadonlyMap<string, readonly string[]>,
  start: Iterable<string>,
) {
  const seen = new Set(start)
  const stack = [...seen]
  while (stack.length) {
    const source = stack.pop()
    if (source === undefined) break
    for (const target of graph.get(source) ?? []) {
      if (seen.has(target)) continue
      seen.add(target)
      stack.push(target)
    }
  }
  return seen
}

export function hasCycle(graph: ReadonlyMap<string, readonly string[]>) {
  const active = new Set<string>()
  const finished = new Set<string>()
  for (const root of graph.keys()) {
    if (finished.has(root)) continue
    const stack = [{ node: root, next: 0 }]
    active.add(root)
    while (stack.length) {
      const frame = stack[stack.length - 1]
      const children = graph.get(frame.node) ?? []
      const target = children[frame.next++]
      if (target === undefined) {
        active.delete(frame.node)
        finished.add(frame.node)
        stack.pop()
      } else if (active.has(target)) {
        return true
      } else if (!finished.has(target)) {
        active.add(target)
        stack.push({ node: target, next: 0 })
      }
    }
  }
  return false
}
