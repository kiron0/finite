import type { Automaton } from "@/types/automata"
import type {
  SimulationResult,
  SimulationStatus,
  SimulationStep,
} from "@/types/simulation"
import { epsilonClosure } from "./epsilon-closure"
import { normalizeSymbol, tokenize } from "./tokenize"
import { indexTransitions } from "./transition-index"

type Options = {
  mode?: "character" | "token"
  strict?: boolean
  signal?: AbortSignal
  maxOperations?: number
}

export function simulate(
  machine: Automaton,
  input: string | readonly string[],
  options: Options = {},
): SimulationResult {
  const start = performance.now()
  const steps: SimulationStep[] = []
  let active = new Set<string>()
  let consumedSymbols = 0
  function finish(status: SimulationStatus): SimulationResult {
    return {
      status,
      accepted:
        status === "accepted" ? true : status === "rejected" ? false : null,
      steps,
      finalStates: [...active],
      consumedSymbols,
      executionTime: performance.now() - start,
    }
  }

  if (options.signal?.aborted) return finish("cancelled")
  if (
    machine.states.length > 500 ||
    machine.transitions.length > 5000 ||
    machine.alphabet.length > 256 ||
    input.length > 100000
  )
    return finish("limit-exceeded")
  const tokens = tokenize(input, options.mode)
  if (tokens.length > 10000) return finish("limit-exceeded")

  const states = new Map(machine.states.map((state) => [state.id, state]))
  const alphabet = new Set(machine.alphabet.map(normalizeSymbol))
  if (
    !machine.initialStateId ||
    !states.has(machine.initialStateId) ||
    states.size !== machine.states.length ||
    alphabet.size !== machine.alphabet.length ||
    alphabet.has("") ||
    alphabet.has("ε")
  )
    return finish("invalid")
  if (tokens.some((token) => !alphabet.has(token))) return finish("invalid")

  const ids = new Set<string>()
  for (const transition of machine.transitions) {
    if (
      ids.has(transition.id) ||
      !states.has(transition.from) ||
      !states.has(transition.to)
    )
      return finish("invalid")
    ids.add(transition.id)
    if (
      transition.symbol === null
        ? machine.type !== "epsilon-nfa"
        : !alphabet.has(normalizeSymbol(transition.symbol))
    )
      return finish("invalid")
  }
  const index = indexTransitions(machine.transitions)
  if (machine.type === "dfa") {
    for (const state of states.keys()) {
      for (const symbol of alphabet) {
        const count = new Set(
          index
            .get(state)
            ?.get(symbol)
            ?.map((edge) => edge.to),
        ).size
        if (count > 1 || (options.strict !== false && count !== 1))
          return finish("invalid")
      }
    }
  }

  let operations = 0
  const limit = options.maxOperations ?? 2000000
  function close(seed: Set<string>) {
    if (machine.type !== "epsilon-nfa")
      return { states: seed, transitionIds: [] }
    const result = epsilonClosure(seed, index)
    operations += result.states.size + result.transitionIds.length
    return result
  }
  const initial = close(new Set([machine.initialStateId]))
  if (operations > limit) return finish("limit-exceeded")
  active = initial.states
  steps.push({
    index: 0,
    symbol: null,
    inputPosition: 0,
    previousStates: [],
    currentStates: [...active],
    transitionIds: [],
    epsilonTransitionIds: initial.transitionIds,
    get remainingInput() {
      return tokens.slice()
    },
    explanationKey: "initial",
  })

  for (const [i, symbol] of tokens.entries()) {
    if (options.signal?.aborted) return finish("cancelled")
    const destinations = new Set<string>()
    const transitionIds: string[] = []
    for (const source of active) {
      operations++
      for (const transition of index.get(source)?.get(symbol) ?? []) {
        operations++
        if (operations > limit) return finish("limit-exceeded")
        destinations.add(transition.to)
        transitionIds.push(transition.id)
      }
    }
    const closed = close(destinations)
    if (operations > limit) return finish("limit-exceeded")
    const previousStates = [...active]
    active = closed.states
    consumedSymbols = i + 1
    steps.push({
      index: consumedSymbols,
      symbol,
      inputPosition: consumedSymbols,
      previousStates,
      currentStates: [...active],
      transitionIds,
      epsilonTransitionIds: closed.transitionIds,
      get remainingInput() {
        return tokens.slice(i + 1)
      },
      explanationKey: active.size ? "advanced" : "deadEnd",
    })
    if (!active.size) return finish("rejected")
  }
  return finish(
    [...active].some((state) => states.get(state)?.isAccepting)
      ? "accepted"
      : "rejected",
  )
}
