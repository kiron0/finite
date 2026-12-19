import { subscript } from "@/lib/automata/edit"
import { tokenize } from "@/lib/automata/engine/tokenize"
import { withLayout } from "@/lib/automata/layout"
import type { Automaton, MachineType } from "@/types/automata"

export interface AutomataExample {
  id: string
  slug: string
  type: MachineType
  difficulty: "beginner" | "intermediate" | "advanced"
  group: "dfa" | "nfa" | "epsilon-nfa" | "bangla"
  titleKey: string
  descriptionKey: string
  explanationKey: string
  machine: Automaton
  testCases: { input: string[]; expected: boolean }[]
}

type Edge = [number, string | null, number]

function machine(
  slug: string,
  type: MachineType,
  alphabet: string[],
  count: number,
  accepting: number[],
  edges: Edge[],
): Automaton {
  return withLayout({
    id: slug,
    name: slug,
    type,
    alphabet,
    initialStateId: "q0",
    states: Array.from({ length: count }, (_, i) => ({
      id: `q${i}`,
      label: `q${subscript(i)}`,
      isAccepting: accepting.includes(i),
      position: { x: 0, y: 0 },
    })),
    transitions: edges.map(([from, symbol, to], i) => ({
      id: `t${i}`,
      from: `q${from}`,
      to: `q${to}`,
      symbol,
    })),
  })
}

function cases(accept: string[], reject: string[]) {
  return [
    ...accept.map((word) => ({ input: tokenize(word), expected: true })),
    ...reject.map((word) => ({ input: tokenize(word), expected: false })),
  ]
}

function define(
  slug: string,
  group: AutomataExample["group"],
  difficulty: AutomataExample["difficulty"],
  automaton: Automaton,
  testCases: AutomataExample["testCases"],
): AutomataExample {
  return {
    id: slug,
    slug,
    type: automaton.type,
    group,
    difficulty,
    titleKey: `items.${slug}.title`,
    descriptionKey: `items.${slug}.description`,
    explanationKey: `items.${slug}.explanation`,
    machine: automaton,
    testCases,
  }
}

const bits = ["0", "1"]
const ab = ["a", "b"]

export const library: AutomataExample[] = [
  define(
    "ends-in-1",
    "dfa",
    "beginner",
    machine(
      "ends-in-1",
      "dfa",
      bits,
      2,
      [1],
      [
        [0, "0", 0],
        [0, "1", 1],
        [1, "0", 0],
        [1, "1", 1],
      ],
    ),
    cases(["1", "101", "0011"], ["", "0", "10"]),
  ),
  define(
    "ends-in-01",
    "dfa",
    "beginner",
    machine(
      "ends-in-01",
      "dfa",
      bits,
      3,
      [2],
      [
        [0, "0", 1],
        [0, "1", 0],
        [1, "0", 1],
        [1, "1", 2],
        [2, "0", 1],
        [2, "1", 0],
      ],
    ),
    cases(["01", "1101", "0001"], ["", "10", "011"]),
  ),
  define(
    "even-zeros",
    "dfa",
    "beginner",
    machine(
      "even-zeros",
      "dfa",
      bits,
      2,
      [0],
      [
        [0, "0", 1],
        [0, "1", 0],
        [1, "0", 0],
        [1, "1", 1],
      ],
    ),
    cases(["", "00", "1010", "111"], ["0", "10", "000"]),
  ),
  define(
    "odd-ones",
    "dfa",
    "beginner",
    machine(
      "odd-ones",
      "dfa",
      bits,
      2,
      [1],
      [
        [0, "0", 0],
        [0, "1", 1],
        [1, "0", 1],
        [1, "1", 0],
      ],
    ),
    cases(["1", "010", "111"], ["", "11", "0110"]),
  ),
  define(
    "contains-101",
    "dfa",
    "intermediate",
    machine(
      "contains-101",
      "dfa",
      bits,
      4,
      [3],
      [
        [0, "0", 0],
        [0, "1", 1],
        [1, "0", 2],
        [1, "1", 1],
        [2, "0", 0],
        [2, "1", 3],
        [3, "0", 3],
        [3, "1", 3],
      ],
    ),
    cases(["101", "11010", "0101"], ["", "100", "1001"]),
  ),
  define(
    "starts-with-0",
    "dfa",
    "beginner",
    machine(
      "starts-with-0",
      "dfa",
      bits,
      3,
      [1],
      [
        [0, "0", 1],
        [0, "1", 2],
        [1, "0", 1],
        [1, "1", 1],
        [2, "0", 2],
        [2, "1", 2],
      ],
    ),
    cases(["0", "01", "0110"], ["", "1", "10"]),
  ),
  define(
    "length-divisible-by-3",
    "dfa",
    "beginner",
    machine(
      "length-divisible-by-3",
      "dfa",
      bits,
      3,
      [0],
      [
        [0, "0", 1],
        [0, "1", 1],
        [1, "0", 2],
        [1, "1", 2],
        [2, "0", 0],
        [2, "1", 0],
      ],
    ),
    cases(["", "010", "111000"], ["0", "11", "0101"]),
  ),
  define(
    "no-consecutive-1s",
    "dfa",
    "intermediate",
    machine(
      "no-consecutive-1s",
      "dfa",
      bits,
      3,
      [0, 1],
      [
        [0, "0", 0],
        [0, "1", 1],
        [1, "0", 0],
        [1, "1", 2],
        [2, "0", 2],
        [2, "1", 2],
      ],
    ),
    cases(["", "1", "1010", "0100"], ["11", "0110", "111"]),
  ),
  define(
    "exactly-two-zeros",
    "dfa",
    "intermediate",
    machine(
      "exactly-two-zeros",
      "dfa",
      bits,
      4,
      [2],
      [
        [0, "0", 1],
        [0, "1", 0],
        [1, "0", 2],
        [1, "1", 1],
        [2, "0", 3],
        [2, "1", 2],
        [3, "0", 3],
        [3, "1", 3],
      ],
    ),
    cases(["00", "1010", "0110"], ["", "0", "000"]),
  ),
  define(
    "binary-divisible-by-3",
    "dfa",
    "advanced",
    machine(
      "binary-divisible-by-3",
      "dfa",
      bits,
      3,
      [0],
      [
        [0, "0", 0],
        [0, "1", 1],
        [1, "0", 2],
        [1, "1", 0],
        [2, "0", 1],
        [2, "1", 2],
      ],
    ),
    cases(["0", "11", "110", "1001"], ["1", "10", "100"]),
  ),
  define(
    "nfa-ends-in-01",
    "nfa",
    "beginner",
    machine(
      "nfa-ends-in-01",
      "nfa",
      bits,
      3,
      [2],
      [
        [0, "0", 0],
        [0, "1", 0],
        [0, "0", 1],
        [1, "1", 2],
      ],
    ),
    cases(["01", "1101", "0001"], ["", "10", "011"]),
  ),
  define(
    "nfa-contains-ab",
    "nfa",
    "beginner",
    machine(
      "nfa-contains-ab",
      "nfa",
      ab,
      3,
      [2],
      [
        [0, "a", 0],
        [0, "b", 0],
        [0, "a", 1],
        [1, "b", 2],
        [2, "a", 2],
        [2, "b", 2],
      ],
    ),
    cases(["ab", "bab", "aabb"], ["", "ba", "bbaa"]),
  ),
  define(
    "nfa-ab-or-ba",
    "nfa",
    "intermediate",
    machine(
      "nfa-ab-or-ba",
      "nfa",
      ab,
      4,
      [3],
      [
        [0, "a", 0],
        [0, "b", 0],
        [0, "a", 1],
        [1, "b", 3],
        [0, "b", 2],
        [2, "a", 3],
        [3, "a", 3],
        [3, "b", 3],
      ],
    ),
    cases(["ab", "ba", "aab"], ["", "aaa", "bbb"]),
  ),
  define(
    "nfa-third-from-end-1",
    "nfa",
    "advanced",
    machine(
      "nfa-third-from-end-1",
      "nfa",
      bits,
      4,
      [3],
      [
        [0, "0", 0],
        [0, "1", 0],
        [0, "1", 1],
        [1, "0", 2],
        [1, "1", 2],
        [2, "0", 3],
        [2, "1", 3],
      ],
    ),
    cases(["100", "0111", "1101"], ["", "10", "0011"]),
  ),
  define(
    "nfa-starts-or-ends-with-a",
    "nfa",
    "intermediate",
    machine(
      "nfa-starts-or-ends-with-a",
      "nfa",
      ab,
      4,
      [1, 3],
      [
        [0, "a", 1],
        [1, "a", 1],
        [1, "b", 1],
        [0, "a", 2],
        [0, "b", 2],
        [2, "a", 2],
        [2, "b", 2],
        [2, "a", 3],
      ],
    ),
    cases(["a", "ab", "ba", "bba"], ["", "b", "bab"]),
  ),
  define(
    "a-star-b-star",
    "epsilon-nfa",
    "beginner",
    machine(
      "a-star-b-star",
      "epsilon-nfa",
      ab,
      2,
      [1],
      [
        [0, "a", 0],
        [0, null, 1],
        [1, "b", 1],
      ],
    ),
    cases(["", "aa", "abb", "b"], ["ba", "aba", "bba"]),
  ),
  define(
    "a-or-b-star",
    "epsilon-nfa",
    "beginner",
    machine(
      "a-or-b-star",
      "epsilon-nfa",
      ["a", "b", "c"],
      3,
      [0],
      [
        [0, null, 1],
        [0, null, 2],
        [1, "a", 0],
        [2, "b", 0],
      ],
    ),
    cases(["", "a", "abba"], ["c", "acb"]),
  ),
  define(
    "ab-or-cd",
    "epsilon-nfa",
    "intermediate",
    machine(
      "ab-or-cd",
      "epsilon-nfa",
      ["a", "b", "c", "d"],
      6,
      [5],
      [
        [0, null, 1],
        [0, null, 3],
        [1, "a", 2],
        [2, "b", 5],
        [3, "c", 4],
        [4, "d", 5],
      ],
    ),
    cases(["ab", "cd"], ["", "ad", "abcd"]),
  ),
  define(
    "optional-prefix",
    "epsilon-nfa",
    "intermediate",
    machine(
      "optional-prefix",
      "epsilon-nfa",
      ab,
      3,
      [2],
      [
        [0, null, 1],
        [0, "a", 1],
        [1, "b", 2],
        [2, "b", 2],
      ],
    ),
    cases(["b", "ab", "abbb"], ["", "a", "aab"]),
  ),
  define(
    "empty-string",
    "epsilon-nfa",
    "beginner",
    machine(
      "empty-string",
      "epsilon-nfa",
      ["a"],
      2,
      [1],
      [
        [0, null, 1],
        [0, "a", 1],
      ],
    ),
    cases(["", "a"], ["aa"]),
  ),
  define(
    "epsilon-cycle",
    "epsilon-nfa",
    "advanced",
    machine(
      "epsilon-cycle",
      "epsilon-nfa",
      ["a"],
      4,
      [3],
      [
        [0, null, 1],
        [1, null, 2],
        [2, null, 0],
        [1, "a", 3],
        [3, null, 0],
      ],
    ),
    cases(["a", "aaa"], [""]),
  ),
  define(
    "bangla-ends-in-ka",
    "bangla",
    "beginner",
    machine(
      "bangla-ends-in-ka",
      "dfa",
      ["ক", "খ"],
      2,
      [1],
      [
        [0, "ক", 1],
        [0, "খ", 0],
        [1, "ক", 1],
        [1, "খ", 0],
      ],
    ),
    cases(["ক", "খক", "কখক"], ["", "খ", "কখ"]),
  ),
  define(
    "bangla-even-ka",
    "bangla",
    "beginner",
    machine(
      "bangla-even-ka",
      "dfa",
      ["ক", "খ"],
      2,
      [0],
      [
        [0, "ক", 1],
        [0, "খ", 0],
        [1, "ক", 0],
        [1, "খ", 1],
      ],
    ),
    cases(["", "কক", "কখক"], ["ক", "খকখ", "ককক"]),
  ),
  define(
    "bangla-binary-ends-in-1",
    "bangla",
    "beginner",
    machine(
      "bangla-binary-ends-in-1",
      "dfa",
      ["০", "১"],
      2,
      [1],
      [
        [0, "০", 0],
        [0, "১", 1],
        [1, "০", 0],
        [1, "১", 1],
      ],
    ),
    cases(["১", "১০১", "০০১১"], ["", "০", "১০"]),
  ),
  define(
    "bangla-contains-kakha",
    "bangla",
    "intermediate",
    machine(
      "bangla-contains-kakha",
      "dfa",
      ["ক", "খ"],
      3,
      [2],
      [
        [0, "ক", 1],
        [0, "খ", 0],
        [1, "ক", 1],
        [1, "খ", 2],
        [2, "ক", 2],
        [2, "খ", 2],
      ],
    ),
    cases(["কখ", "খককখ", "কখখ"], ["", "খক", "ককক"]),
  ),
  define(
    "bangla-odd-ones",
    "bangla",
    "beginner",
    machine(
      "bangla-odd-ones",
      "dfa",
      ["০", "১"],
      2,
      [1],
      [
        [0, "০", 0],
        [0, "১", 1],
        [1, "০", 1],
        [1, "১", 0],
      ],
    ),
    cases(["১", "০১০", "১১১"], ["", "১১", "০১১০"]),
  ),
]

export function findExample(slug: string) {
  return library.find((example) => example.slug === slug) ?? null
}
