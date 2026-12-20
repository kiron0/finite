import type {
  AutomataState,
  Automaton,
  Position,
  Transition,
} from "@/types/automata"
import { nanoid } from "nanoid"
import { normalizeSymbol } from "./engine/tokenize"
import { layeredLayout } from "./layout"

const subscripts = "₀₁₂₃₄₅₆₇₈₉"

export function subscript(value: number) {
  return String(value)
    .split("")
    .map((digit) => subscripts[Number(digit)])
    .join("")
}

function nextLabel(machine: Automaton) {
  const used = new Set(machine.states.map((state) => state.label.trim()))
  for (let index = 0; ; index++) {
    const label = `q${subscript(index)}`
    if (!used.has(label) && !used.has(`q${index}`)) return label
  }
}

export function freePosition(states: AutomataState[], near?: Position) {
  const origin = near ?? { x: 0, y: 0 }
  for (let index = 0; ; index++) {
    const spot = near
      ? {
          x: origin.x + (index % 4) * 40,
          y: origin.y + Math.floor(index / 4) * 40,
        }
      : { x: (index % 5) * 150, y: Math.floor(index / 5) * 130 }
    if (
      states.every(
        (state) =>
          Math.hypot(state.position.x - spot.x, state.position.y - spot.y) >=
          (near ? 60 : 100),
      )
    )
      return spot
  }
}

export function addState(
  machine: Automaton,
  options: { position?: Position; label?: string; id?: string } = {},
) {
  const id = options.id ?? nanoid()
  const label = options.label?.trim().normalize("NFC") || nextLabel(machine)
  const next: Automaton = {
    ...machine,
    initialStateId: machine.initialStateId ?? id,
    states: [
      ...machine.states,
      {
        id,
        label,
        isAccepting: false,
        position: options.position ?? freePosition(machine.states),
      },
    ],
  }
  return { machine: next, id }
}

export function renameState(machine: Automaton, id: string, label: string) {
  return {
    ...machine,
    states: machine.states.map((state) =>
      state.id === id ? { ...state, label } : state,
    ),
  }
}

export function setInitial(machine: Automaton, id: string) {
  return machine.states.some((state) => state.id === id)
    ? { ...machine, initialStateId: id }
    : machine
}

export function toggleAccepting(
  machine: Automaton,
  ids: readonly string[],
  value?: boolean,
) {
  const targets = new Set(ids)
  const selected = machine.states.filter((state) => targets.has(state.id))
  const next = value ?? !selected.every((state) => state.isAccepting)
  return {
    ...machine,
    states: machine.states.map((state) =>
      targets.has(state.id) ? { ...state, isAccepting: next } : state,
    ),
  }
}

export function removeStates(machine: Automaton, ids: readonly string[]) {
  const targets = new Set(ids)
  return {
    ...machine,
    initialStateId:
      machine.initialStateId && targets.has(machine.initialStateId)
        ? null
        : machine.initialStateId,
    states: machine.states.filter((state) => !targets.has(state.id)),
    transitions: machine.transitions.filter(
      (edge) => !targets.has(edge.from) && !targets.has(edge.to),
    ),
  }
}

export interface Fragment {
  states: AutomataState[]
  transitions: Transition[]
}

export function copyFragment(
  machine: Automaton,
  ids: readonly string[],
): Fragment {
  const targets = new Set(ids)
  return {
    states: machine.states.filter((state) => targets.has(state.id)),
    transitions: machine.transitions.filter(
      (edge) => targets.has(edge.from) && targets.has(edge.to),
    ),
  }
}

export function pasteFragment(
  machine: Automaton,
  fragment: Fragment,
  offset: Position = { x: 40, y: 40 },
) {
  const ids = new Map(fragment.states.map((state) => [state.id, nanoid()]))
  const used = new Set(machine.states.map((state) => state.label))
  const states = fragment.states.map((state) => {
    let label = state.label
    while (used.has(label)) label = `${label}′`
    used.add(label)
    return {
      ...state,
      id: ids.get(state.id)!,
      label,
      position: {
        x: state.position.x + offset.x,
        y: state.position.y + offset.y,
      },
    }
  })
  const transitions = fragment.transitions
    .filter((edge) => ids.has(edge.from) && ids.has(edge.to))
    .map((edge) => ({
      ...edge,
      id: nanoid(),
      from: ids.get(edge.from)!,
      to: ids.get(edge.to)!,
    }))
  const alphabet = [...machine.alphabet]
  for (const edge of transitions)
    if (
      edge.symbol !== null &&
      !alphabet.some(
        (symbol) => normalizeSymbol(symbol) === normalizeSymbol(edge.symbol!),
      )
    )
      alphabet.push(edge.symbol)
  return {
    machine: {
      ...machine,
      alphabet,
      initialStateId: machine.initialStateId ?? states[0]?.id ?? null,
      states: [...machine.states, ...states],
      transitions: [...machine.transitions, ...transitions],
    },
    ids: states.map((state) => state.id),
  }
}

export function duplicateStates(machine: Automaton, ids: readonly string[]) {
  return pasteFragment(machine, copyFragment(machine, ids))
}

export function symbolsBetween(machine: Automaton, from: string, to: string) {
  return machine.transitions
    .filter((edge) => edge.from === from && edge.to === to)
    .map((edge) => edge.symbol)
}

export function setTransitionSymbols(
  machine: Automaton,
  from: string,
  to: string,
  symbols: readonly (string | null)[],
) {
  const wanted = new Map(
    symbols.map((symbol) => [
      symbol === null ? null : normalizeSymbol(symbol),
      symbol,
    ]),
  )
  const kept: Transition[] = []
  const present = new Set<string | null>()
  for (const edge of machine.transitions) {
    if (edge.from !== from || edge.to !== to) {
      kept.push(edge)
      continue
    }
    const key = edge.symbol === null ? null : normalizeSymbol(edge.symbol)
    if (wanted.has(key) && !present.has(key)) {
      kept.push(edge)
      present.add(key)
    }
  }
  const alphabet = [...machine.alphabet]
  for (const [key, symbol] of wanted) {
    if (present.has(key)) continue
    kept.push({ id: nanoid(), from, to, symbol })
    if (
      symbol !== null &&
      !alphabet.some((entry) => normalizeSymbol(entry) === key)
    )
      alphabet.push(symbol)
  }
  return { ...machine, alphabet, transitions: kept }
}

export function setCellTargets(
  machine: Automaton,
  from: string,
  symbol: string | null,
  targets: readonly string[],
) {
  const key = symbol === null ? null : normalizeSymbol(symbol)
  const wanted = new Set(targets)
  const present = new Set<string>()
  const transitions = machine.transitions.filter((edge) => {
    const matches =
      edge.from === from &&
      (edge.symbol === null
        ? key === null
        : normalizeSymbol(edge.symbol) === key)
    if (!matches) return true
    if (!wanted.has(edge.to) || present.has(edge.to)) return false
    present.add(edge.to)
    return true
  })
  for (const to of wanted)
    if (!present.has(to)) transitions.push({ id: nanoid(), from, to, symbol })
  return { ...machine, transitions }
}

export function removeTransitions(machine: Automaton, ids: readonly string[]) {
  const targets = new Set(ids)
  return {
    ...machine,
    transitions: machine.transitions.filter((edge) => !targets.has(edge.id)),
  }
}

export function addSymbol(machine: Automaton, raw: string) {
  const symbol = raw.normalize("NFC")
  if (
    !symbol.trim() ||
    machine.alphabet.length >= 256 ||
    machine.alphabet.some((entry) => normalizeSymbol(entry) === symbol)
  )
    return machine
  return { ...machine, alphabet: [...machine.alphabet, symbol] }
}

export function removeSymbol(machine: Automaton, symbol: string) {
  const key = normalizeSymbol(symbol)
  return {
    ...machine,
    alphabet: machine.alphabet.filter(
      (entry) => normalizeSymbol(entry) !== key,
    ),
    transitions: machine.transitions.filter(
      (edge) => edge.symbol === null || normalizeSymbol(edge.symbol) !== key,
    ),
  }
}

export function movePositions(
  machine: Automaton,
  positions: ReadonlyMap<string, Position>,
) {
  return {
    ...machine,
    states: machine.states.map((state) =>
      positions.has(state.id)
        ? { ...state, position: positions.get(state.id)! }
        : state,
    ),
  }
}

export type Alignment =
  "left" | "center" | "right" | "top" | "middle" | "bottom"

export function align(
  machine: Automaton,
  ids: readonly string[],
  mode: Alignment,
) {
  const targets = machine.states.filter((state) => ids.includes(state.id))
  if (targets.length < 2) return machine
  const xs = targets.map((state) => state.position.x)
  const ys = targets.map((state) => state.position.y)
  const value = {
    left: Math.min(...xs),
    center: (Math.min(...xs) + Math.max(...xs)) / 2,
    right: Math.max(...xs),
    top: Math.min(...ys),
    middle: (Math.min(...ys) + Math.max(...ys)) / 2,
    bottom: Math.max(...ys),
  }[mode]
  const horizontal = mode === "left" || mode === "center" || mode === "right"
  return movePositions(
    machine,
    new Map(
      targets.map((state) => [
        state.id,
        horizontal
          ? { x: value, y: state.position.y }
          : { x: state.position.x, y: value },
      ]),
    ),
  )
}

export function distribute(
  machine: Automaton,
  ids: readonly string[],
  axis: "x" | "y",
) {
  const targets = machine.states
    .filter((state) => ids.includes(state.id))
    .sort((a, b) => a.position[axis] - b.position[axis])
  if (targets.length < 3) return machine
  const first = targets[0].position[axis]
  const step = (targets.at(-1)!.position[axis] - first) / (targets.length - 1)
  return movePositions(
    machine,
    new Map(
      targets.map((state, i) => [
        state.id,
        { ...state.position, [axis]: first + step * i },
      ]),
    ),
  )
}

export function autoLayout(machine: Automaton) {
  return movePositions(machine, layeredLayout(machine))
}

export function blankMachine(
  type: Automaton["type"] = "dfa",
  alphabet: string[] = ["0", "1"],
): Automaton {
  return {
    id: nanoid(),
    name: "Untitled machine",
    type,
    alphabet,
    states: [],
    transitions: [],
    initialStateId: null,
  }
}
