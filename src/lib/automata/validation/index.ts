import type { Automaton, Transition } from "@/types/automata"
import type {
  ValidationCode,
  ValidationIssue,
  ValidationResult,
  ValidationSeverity,
} from "@/types/validation"
import { normalizeSymbol, tokenize } from "../engine/tokenize"
import { indexTransitions } from "../engine/transition-index"
import { graphIndex, hasCycle, reachable } from "./reachability"

type Details = Omit<ValidationIssue, "id" | "severity" | "code" | "messageKey">

function collector() {
  const result: ValidationResult = {
    isValid: true,
    errors: [],
    warnings: [],
    information: [],
    suggestions: [],
  }
  const groups = {
    error: result.errors,
    warning: result.warnings,
    info: result.information,
    suggestion: result.suggestions,
  }
  let count = 0
  function add(
    code: ValidationCode,
    severity: ValidationSeverity,
    details: Details = {},
  ) {
    groups[severity].push({
      ...details,
      code,
      severity,
      id: `${code}-${count++}`,
      messageKey: code,
    })
    if (severity === "error") result.isValid = false
  }
  return { result, add }
}

export function validateMachine(
  machine: Automaton,
  options: { strict?: boolean; tokenMode?: boolean } = {},
) {
  const { result, add } = collector()
  const states = new Map(machine.states.map((state) => [state.id, state]))
  const labels = new Set<string>()
  if (!states.size) add("ST001", "error")
  if (machine.initialStateId === null) add("ST005", "error")
  else if (!states.has(machine.initialStateId))
    add("ST007", "error", { stateIds: [machine.initialStateId] })

  const ids = new Set<string>()
  for (const state of machine.states) {
    const label = normalizeSymbol(state.label.trim())
    const detail = { stateIds: [state.id], params: { state: state.label } }
    if (!label) add("ST002", "error", detail)
    if (label && labels.has(label)) add("ST003", "error", detail)
    if (ids.has(state.id)) add("ST004", "error", detail)
    if (label.length > 80) add("ST012", "warning", detail)
    if (
      !Number.isFinite(state.position.x) ||
      !Number.isFinite(state.position.y)
    )
      add("ST013", "error", detail)
    labels.add(label)
    ids.add(state.id)
  }
  const accepts = machine.states
    .filter((state) => state.isAccepting)
    .map((state) => state.id)
  if (!accepts.length) add("ST008", "warning")

  const alphabet = new Map<string, string>()
  if (!machine.alphabet.length) add("AL001", "warning")
  for (const raw of machine.alphabet) {
    const symbol = normalizeSymbol(raw)
    const detail = { symbols: [raw], params: { symbol: raw } }
    if (!symbol) add("AL003", "error", detail)
    else if (!symbol.trim() && !options.tokenMode) add("AL005", "error", detail)
    if (symbol === "ε") add("AL004", "error", detail)
    if (/[\p{Cc}\p{Cs}]/u.test(symbol)) add("AL009", "error", detail)
    if (alphabet.has(symbol))
      add(alphabet.get(symbol) === raw ? "AL002" : "AL006", "error", detail)
    alphabet.set(symbol, raw)
  }
  if (!options.tokenMode) {
    const ambiguous = [...alphabet.keys()].filter(
      (symbol) => tokenize(symbol).length > 1,
    )
    if (ambiguous.length) add("AL008", "warning", { symbols: ambiguous })
  }

  const edgeIds = new Set<string>()
  const triples = new Map<string, string>()
  const used = new Set<string>()
  const valid: Transition[] = []
  for (const transition of machine.transitions) {
    const symbol =
      transition.symbol === null ? null : normalizeSymbol(transition.symbol)
    const detail = {
      transitionIds: [transition.id],
      stateIds: [transition.from, transition.to],
      params: { symbol: transition.symbol ?? "ε" },
    }
    if (edgeIds.has(transition.id)) add("TR010", "error", detail)
    edgeIds.add(transition.id)
    if (!states.has(transition.from)) add("TR001", "error", detail)
    if (!states.has(transition.to)) add("TR002", "error", detail)
    if (symbol === null && machine.type === "dfa") add("TR006", "error", detail)
    if (symbol === null && machine.type === "nfa") add("TR007", "error", detail)
    if (symbol === "") add("TR005", "error", detail)
    else if (symbol !== null && !alphabet.has(symbol))
      add("TR003", "error", detail)
    else if (symbol !== null) used.add(symbol)
    const triple = JSON.stringify([transition.from, symbol, transition.to])
    if (triples.has(triple))
      add("TR004", "warning", {
        ...detail,
        fix: {
          action: "removeDuplicateTransition",
          payload: { transitionId: transition.id },
        },
      })
    else triples.set(triple, transition.id)
    if (
      states.has(transition.from) &&
      states.has(transition.to) &&
      (symbol === null
        ? machine.type === "epsilon-nfa"
        : !!symbol && alphabet.has(symbol))
    )
      valid.push(transition)
  }

  const index = indexTransitions(valid)
  const forward = graphIndex(valid)
  const backward = graphIndex(valid, true)
  const fromStart =
    machine.initialStateId === null || !states.has(machine.initialStateId)
      ? null
      : reachable(forward, [machine.initialStateId])
  const productive = reachable(backward, accepts)
  for (const state of machine.states) {
    const detail = { stateIds: [state.id], params: { state: state.label } }
    if (fromStart && !fromStart.has(state.id)) add("ST009", "warning", detail)
    if (!productive.has(state.id)) add("ST010", "info", detail)
    if (!forward.has(state.id) && !backward.has(state.id))
      add("ST011", "warning", detail)
    if (machine.type !== "dfa") continue
    for (const symbol of alphabet.keys()) {
      const edges = index.get(state.id)?.get(symbol) ?? []
      const targets = new Set(edges.map((edge) => edge.to))
      const pair = {
        ...detail,
        symbols: [symbol],
        params: { state: state.label, symbol },
      }
      if (!targets.size)
        add("TR009", options.strict === false ? "warning" : "error", {
          ...pair,
          fix: { action: "completeDfa", payload: {} },
        })
      if (targets.size > 1)
        add("TR008", "error", {
          ...pair,
          transitionIds: edges.map((edge) => edge.id),
        })
    }
  }
  for (const symbol of alphabet.keys())
    if (!used.has(symbol))
      add("AL007", "info", { symbols: [symbol], params: { symbol } })
  if (
    machine.type === "epsilon-nfa" &&
    hasCycle(graphIndex(valid.filter((edge) => edge.symbol === null)))
  )
    add("TR011", "info")
  return result
}

export function validateInput(
  input: string | readonly string[],
  alphabet: readonly string[],
  options: { mode?: "character" | "token"; maxTokens?: number } = {},
) {
  const { result, add } = collector()
  if (input.length > 100000) {
    add("IN002", "error")
    return { ...result, tokens: [] }
  }
  const tokens = tokenize(input, options.mode)
  const allowed = new Set(alphabet.map(normalizeSymbol))
  if (tokens.length > (options.maxTokens ?? 10000)) add("IN002", "error")
  for (const [index, symbol] of tokens.entries()) {
    const detail = {
      inputIndex: index,
      symbols: [symbol],
      params: { symbol, position: index + 1 },
    }
    if (/[\p{Cs}]/u.test(symbol)) add("IN006", "error", detail)
    else if (symbol === "ε") add("IN005", "error", detail)
    else if (!allowed.has(symbol)) add("IN001", "error", detail)
  }
  return { ...result, tokens }
}
