import type { Automaton, MachineType } from "@/types/automata"
import { endsInOne } from "./dfa"
import { emptyOrOnes } from "./epsilon-nfa"
import { containsOneZero } from "./nfa"

export const examples: Record<MachineType, Automaton> = {
  dfa: {
    ...endsInOne,
    states: endsInOne.states.map((state) => ({
      ...state,
      position: { x: state.position.x * 220, y: 65 },
    })),
  },
  nfa: containsOneZero,
  "epsilon-nfa": emptyOrOnes,
}
