import type { Automaton } from "@/types/automata"

export const emptyOrOnes: Automaton = {
  id: "empty-or-ones",
  name: "Zero or more ones",
  type: "epsilon-nfa",
  alphabet: ["1"],
  initialStateId: "q0",
  states: [
    { id: "q0", label: "q₀", position: { x: 0, y: 65 }, isAccepting: false },
    { id: "q1", label: "q₁", position: { x: 200, y: 65 }, isAccepting: true },
  ],
  transitions: [
    { id: "empty", from: "q0", to: "q1", symbol: null },
    { id: "repeat", from: "q1", to: "q1", symbol: "1" },
  ],
}
