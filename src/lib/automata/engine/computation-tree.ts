import type { Automaton } from "@/types/automata"
import { normalizeSymbol } from "./tokenize"
import { indexTransitions } from "./transition-index"

export interface ComputationNode {
  state: string
  inputPosition: number
  parent: number | null
  symbol: string | null
  status: "open" | "accepting" | "dead-end" | "merged"
  depth: number
}

export function computationTree(
  machine: Automaton,
  tokens: readonly string[],
  limit = 2000,
) {
  const nodes: ComputationNode[] = []
  if (!machine.initialStateId) return { nodes, truncated: false }
  const index = indexTransitions(machine.transitions)
  const accept = new Set(
    machine.states
      .filter((state) => state.isAccepting)
      .map((state) => state.id),
  )
  const visited = new Set<string>()
  let truncated = false
  function add(node: ComputationNode) {
    if (nodes.length >= limit) {
      truncated = true
      return
    }
    const key = JSON.stringify([node.state, node.inputPosition])
    if (visited.has(key)) node.status = "merged"
    else {
      visited.add(key)
      if (node.inputPosition === tokens.length && accept.has(node.state))
        node.status = "accepting"
    }
    nodes.push(node)
  }
  add({
    state: machine.initialStateId,
    inputPosition: 0,
    parent: null,
    symbol: null,
    status: "open",
    depth: 0,
  })
  for (let cursor = 0; cursor < nodes.length && !truncated; cursor++) {
    const node = nodes[cursor]
    if (node.status === "merged") continue
    const outgoing = index.get(node.state)
    const symbol = tokens[node.inputPosition]
    const matching =
      symbol === undefined ? [] : (outgoing?.get(normalizeSymbol(symbol)) ?? [])
    const epsilon =
      machine.type === "epsilon-nfa" ? (outgoing?.get(null) ?? []) : []
    if (!matching.length && !epsilon.length && node.status !== "accepting")
      node.status = "dead-end"
    for (const edge of [...epsilon, ...matching]) {
      add({
        state: edge.to,
        inputPosition: node.inputPosition + Number(edge.symbol !== null),
        parent: cursor,
        symbol: edge.symbol,
        status: "open",
        depth: node.depth + 1,
      })
      if (truncated) break
    }
  }
  return { nodes, truncated }
}
