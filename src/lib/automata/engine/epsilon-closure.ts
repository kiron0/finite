import type { TransitionIndex } from "./transition-index"

export function epsilonClosure(seed: Iterable<string>, index: TransitionIndex) {
  const states = new Set(seed)
  const pending = [...states]
  const transitionIds = new Set<string>()
  while (pending.length) {
    const source = pending.pop()
    if (source === undefined) break
    for (const transition of index.get(source)?.get(null) ?? []) {
      transitionIds.add(transition.id)
      if (!states.has(transition.to)) {
        states.add(transition.to)
        pending.push(transition.to)
      }
    }
  }
  return { states, transitionIds: [...transitionIds] }
}
