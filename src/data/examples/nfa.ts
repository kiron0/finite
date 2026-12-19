import type { Automaton } from "@/types/automata"

export const containsOneZero: Automaton = {
  id: "contains-one-zero",
  name: "Contains 10",
  type: "nfa",
  alphabet: ["0", "1"],
  initialStateId: "q0",
  states: [
    { id: "q0", label: "q₀", position: { x: 0, y: 65 }, isAccepting: false },
    { id: "q1", label: "q₁", position: { x: 170, y: 65 }, isAccepting: false },
    { id: "q2", label: "q₂", position: { x: 340, y: 65 }, isAccepting: true },
  ],
  transitions: [
    { id: "start-0", from: "q0", to: "q0", symbol: "0" },
    { id: "start-1", from: "q0", to: "q0", symbol: "1" },
    { id: "guess-1", from: "q0", to: "q1", symbol: "1" },
    { id: "match-0", from: "q1", to: "q2", symbol: "0" },
    { id: "end-0", from: "q2", to: "q2", symbol: "0" },
    { id: "end-1", from: "q2", to: "q2", symbol: "1" },
  ],
}
