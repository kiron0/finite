import type { Automaton, Transition } from "@/types/automata"
import type { ValidationIssue } from "@/types/validation"
import { normalizeSymbol } from "../engine/tokenize"

export function previewRepair(
  machine: Automaton,
  issue: ValidationIssue,
): Automaton | null {
  if (issue.code === "TR004") {
    const id = issue.fix?.payload.transitionId
    const transition = machine.transitions.find((edge) => edge.id === id)
    if (
      !transition ||
      !machine.transitions.some(
        (edge) =>
          edge.id !== id &&
          edge.from === transition.from &&
          edge.to === transition.to &&
          edge.symbol?.normalize("NFC") === transition.symbol?.normalize("NFC"),
      )
    )
      return null
    return {
      ...machine,
      transitions: machine.transitions.filter((edge) => edge.id !== id),
    }
  }
  if (issue.code === "TR003") {
    const symbol = issue.symbols?.[0] ?? issue.params?.symbol
    if (
      typeof symbol !== "string" ||
      !symbol.trim() ||
      symbol === "ε" ||
      /[\p{Cc}\p{Cs}]/u.test(symbol) ||
      machine.alphabet.some(
        (entry) => normalizeSymbol(entry) === normalizeSymbol(symbol),
      ) ||
      machine.alphabet.length >= 256
    )
      return null
    return { ...machine, alphabet: [...machine.alphabet, symbol] }
  }
  if (
    (issue.code === "TR006" || issue.code === "TR007") &&
    machine.type !== "epsilon-nfa"
  ) {
    return { ...machine, type: "epsilon-nfa" }
  }
  if (issue.code === "ST013") {
    const id = issue.stateIds?.[0]
    if (!machine.states.some((state) => state.id === id)) return null
    return {
      ...machine,
      states: machine.states.map((state) =>
        state.id === id ? { ...state, position: { x: 0, y: 64 } } : state,
      ),
    }
  }
  if (issue.code === "ST003") {
    const id = issue.stateIds?.[0]
    const state = machine.states.find((entry) => entry.id === id)
    if (!state) return null
    const base = state.label.trim()
    const names = new Set(
      machine.states.map((entry) => normalizeSymbol(entry.label.trim())),
    )
    let suffix = 2
    while (names.has(normalizeSymbol(`${base} ${suffix}`))) suffix++
    return {
      ...machine,
      states: machine.states.map((entry) =>
        entry.id === id ? { ...entry, label: `${base} ${suffix}` } : entry,
      ),
    }
  }
  if (issue.code === "ST009") {
    const id = issue.stateIds?.[0]
    if (!id || id === machine.initialStateId) return null
    return {
      ...machine,
      states: machine.states.filter((state) => state.id !== id),
      transitions: machine.transitions.filter(
        (edge) => edge.from !== id && edge.to !== id,
      ),
    }
  }
  if (
    issue.code !== "TR009" ||
    machine.type !== "dfa" ||
    machine.states.length >= 500 ||
    !machine.alphabet.length
  )
    return null

  const seen = new Map<string, string>()
  for (const edge of machine.transitions) {
    if (edge.symbol === null) return null
    const key = JSON.stringify([edge.from, normalizeSymbol(edge.symbol)])
    if (seen.has(key) && seen.get(key) !== edge.to) return null
    seen.set(key, edge.to)
  }
  const stateIds = new Set(machine.states.map((state) => state.id))
  const names = new Set(machine.states.map((state) => state.label))
  let sinkId = "sink"
  let sinkLabel = "∅"
  for (let i = 2; stateIds.has(sinkId); i++) sinkId = `sink-${i}`
  for (let i = 2; names.has(sinkLabel); i++) sinkLabel = `∅ ${i}`
  const missing: Array<[string, string]> = []
  for (const state of machine.states)
    for (const symbol of machine.alphabet) {
      if (!seen.has(JSON.stringify([state.id, normalizeSymbol(symbol)])))
        missing.push([state.id, symbol])
      if (
        missing.length + machine.transitions.length + machine.alphabet.length >
        5000
      )
        return null
    }
  if (!missing.length) return null
  const used = new Set(machine.transitions.map((edge) => edge.id))
  const additional: Transition[] = []
  let i = 0
  for (const [from, symbol] of [
    ...missing,
    ...machine.alphabet.map((symbol): [string, string] => [sinkId, symbol]),
  ]) {
    while (used.has(`complete-${i}`)) i++
    additional.push({ id: `complete-${i++}`, from, to: sinkId, symbol })
  }
  const position = {
    x: Math.max(0, ...machine.states.map((state) => state.position.x)) + 160,
    y: 64,
  }
  return {
    ...machine,
    states: [
      ...machine.states,
      { id: sinkId, label: sinkLabel, position, isAccepting: false },
    ],
    transitions: [...machine.transitions, ...additional],
  }
}
