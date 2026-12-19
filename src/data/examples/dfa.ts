import type { Automaton } from "@/types/automata"

export const endsInOne: Automaton = {
  id: "ends-in-one",
  name: "Ends in 1",
  type: "dfa",
  alphabet: ["0", "1"],
  initialStateId: "q0",
  states: [
    { id: "q0", label: "q₀", position: { x: 0, y: 0 }, isAccepting: false },
    { id: "q1", label: "q₁", position: { x: 1, y: 0 }, isAccepting: true },
  ],
  transitions: [
    { id: "q0-0", from: "q0", to: "q0", symbol: "0" },
    { id: "q0-1", from: "q0", to: "q1", symbol: "1" },
    { id: "q1-0", from: "q1", to: "q0", symbol: "0" },
    { id: "q1-1", from: "q1", to: "q1", symbol: "1" },
  ],
}
