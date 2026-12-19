import type { Automaton, Transition } from "@/types/automata"
import { withLayout } from "../layout"
import { alphabetOf, uniqueLabels } from "./shared"
import { determinize } from "./subset-construction"

export function complement(source: Automaton, alphabet = alphabetOf(source)) {
  const dfa = determinize(source, alphabet)
  return {
    ...dfa,
    id: `${source.id}-complement`,
    states: dfa.states.map((state) => ({
      ...state,
      isAccepting: !state.isAccepting,
    })),
  }
}

function prefixed(machine: Automaton, prefix: string) {
  const id = (value: string) => `${prefix}${value}`
  return {
    states: machine.states.map((state) => ({ ...state, id: id(state.id) })),
    transitions: machine.transitions.map((edge) => ({
      ...edge,
      id: id(edge.id),
      from: id(edge.from),
      to: id(edge.to),
    })),
    start: machine.initialStateId ? id(machine.initialStateId) : null,
  }
}

export function concatenate(a: Automaton, b: Automaton): Automaton {
  const left = prefixed(a, "a:")
  const right = prefixed(b, "b:")
  const bridges: Transition[] = right.start
    ? left.states
        .filter((state) => state.isAccepting)
        .map((state, i) => ({
          id: `bridge-${i}`,
          from: state.id,
          to: right.start!,
          symbol: null,
        }))
    : []
  return withLayout({
    id: `${a.id}-concat-${b.id}`,
    name: `${a.name} · ${b.name}`,
    type: "epsilon-nfa",
    alphabet: alphabetOf(a, b),
    initialStateId: left.start,
    states: uniqueLabels([
      ...left.states.map((state) => ({ ...state, isAccepting: false })),
      ...right.states,
    ]),
    transitions: [...left.transitions, ...right.transitions, ...bridges],
  })
}

export function star(a: Automaton): Automaton {
  const inner = prefixed(a, "a:")
  const start = "star"
  const loops: Transition[] = inner.start
    ? [
        { id: "star-enter", from: start, to: inner.start, symbol: null },
        ...inner.states
          .filter((state) => state.isAccepting)
          .map((state, i) => ({
            id: `star-back-${i}`,
            from: state.id,
            to: inner.start!,
            symbol: null,
          })),
      ]
    : []
  return withLayout({
    id: `${a.id}-star`,
    name: `(${a.name})*`,
    type: "epsilon-nfa",
    alphabet: alphabetOf(a),
    initialStateId: start,
    states: uniqueLabels([
      { id: start, label: "s", isAccepting: true, position: { x: 0, y: 0 } },
      ...inner.states,
    ]),
    transitions: [...inner.transitions, ...loops],
  })
}
