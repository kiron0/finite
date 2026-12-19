import { findExample } from "@/data/examples/library"
import { tokenize } from "@/lib/automata/engine/tokenize"
import type { Automaton, MachineType } from "@/types/automata"

export interface Problem {
  id: string
  difficulty: "beginner" | "intermediate" | "advanced"
  type: MachineType
  alphabet: string[]
  reference: Automaton
  samples: { input: string[]; expected: boolean }[]
  hidden: string[][]
  hints: number
}

function problem(
  id: string,
  example: string,
  difficulty: Problem["difficulty"],
  type: MachineType,
  samples: [string, boolean][],
  hidden: string[],
  hints = 2,
): Problem {
  const reference = findExample(example)!.machine
  return {
    id,
    difficulty,
    type,
    alphabet: reference.alphabet,
    reference,
    samples: samples.map(([word, expected]) => ({
      input: tokenize(word),
      expected,
    })),
    hidden: hidden.map((word) => tokenize(word)),
    hints,
  }
}

export const problems: Problem[] = [
  problem(
    "ends-in-01",
    "ends-in-01",
    "beginner",
    "dfa",
    [
      ["01", true],
      ["101", true],
      ["10", false],
      ["", false],
    ],
    ["0001", "0110", "1"],
  ),
  problem(
    "even-zeros",
    "even-zeros",
    "beginner",
    "dfa",
    [
      ["", true],
      ["00", true],
      ["0", false],
    ],
    ["1001", "000", "10101"],
  ),
  problem(
    "odd-ones",
    "odd-ones",
    "beginner",
    "dfa",
    [
      ["1", true],
      ["11", false],
    ],
    ["0100", "111", "0110"],
  ),
  problem(
    "contains-101",
    "contains-101",
    "intermediate",
    "dfa",
    [
      ["101", true],
      ["0101", true],
      ["100", false],
    ],
    ["1001", "11011", "0010"],
  ),
  problem(
    "no-consecutive-1s",
    "no-consecutive-1s",
    "intermediate",
    "dfa",
    [
      ["", true],
      ["101", true],
      ["11", false],
    ],
    ["0110", "10101", "111"],
  ),
  problem(
    "binary-divisible-by-3",
    "binary-divisible-by-3",
    "advanced",
    "dfa",
    [
      ["11", true],
      ["110", true],
      ["10", false],
    ],
    ["1001", "1111", "100"],
    3,
  ),
  problem(
    "third-from-end",
    "nfa-third-from-end-1",
    "intermediate",
    "nfa",
    [
      ["100", true],
      ["0111", true],
      ["011", false],
    ],
    ["1000", "0011", "11010"],
  ),
  problem(
    "a-star-b-star",
    "a-star-b-star",
    "beginner",
    "epsilon-nfa",
    [
      ["", true],
      ["aab", true],
      ["ba", false],
    ],
    ["abab", "bbb", "aaab"],
  ),
]

export function findProblem(id: string | null) {
  return problems.find((entry) => entry.id === id) ?? null
}
