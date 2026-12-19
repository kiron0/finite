import * as fc from "fast-check"
import type { Automaton, MachineType } from "../../src/types/automata"

export function build(
  type: MachineType,
  alphabet: string[],
  accepting: string[],
  edges: [string, string | null, string][],
  states?: string[],
  initial = "q0",
): Automaton {
  const ids = states ?? [
    ...new Set([initial, ...accepting, ...edges.flatMap(([a, , b]) => [a, b])]),
  ]
  return {
    id: "fixture",
    name: "fixture",
    type,
    alphabet,
    initialStateId: initial,
    states: ids.map((id, i) => ({
      id,
      label: id,
      isAccepting: accepting.includes(id),
      position: { x: i * 150, y: 0 },
    })),
    transitions: edges.map(([from, symbol, to], i) => ({
      id: `t${i}`,
      from,
      to,
      symbol,
    })),
  }
}

export const endsInOne = build(
  "dfa",
  ["0", "1"],
  ["q1"],
  [
    ["q0", "0", "q0"],
    ["q0", "1", "q1"],
    ["q1", "0", "q0"],
    ["q1", "1", "q1"],
  ],
)

export const evenZeros = build(
  "dfa",
  ["0", "1"],
  ["q0"],
  [
    ["q0", "0", "q1"],
    ["q0", "1", "q0"],
    ["q1", "0", "q0"],
    ["q1", "1", "q1"],
  ],
)

export const endsInZeroOne = build(
  "nfa",
  ["0", "1"],
  ["q2"],
  [
    ["q0", "0", "q0"],
    ["q0", "1", "q0"],
    ["q0", "0", "q1"],
    ["q1", "1", "q2"],
  ],
)

export const aStarBStar = build(
  "epsilon-nfa",
  ["a", "b"],
  ["q1"],
  [
    ["q0", "a", "q0"],
    ["q0", null, "q1"],
    ["q1", "b", "q1"],
  ],
)

export const machineArbitrary = (
  types: MachineType[] = ["nfa", "epsilon-nfa"],
) =>
  fc
    .record({
      size: fc.integer({ min: 1, max: 5 }),
      type: fc.constantFrom(...types),
      accepting: fc.array(fc.boolean(), { minLength: 5, maxLength: 5 }),
      edges: fc.array(
        fc.tuple(
          fc.nat(4),
          fc.constantFrom<string | null>("a", "b", null),
          fc.nat(4),
        ),
        { maxLength: 14 },
      ),
    })
    .map(({ size, type, accepting, edges }) => {
      const states = Array.from({ length: size }, (_, i) => `q${i}`)
      return build(
        type,
        ["a", "b"],
        states.filter((_, i) => accepting[i]),
        edges
          .filter(([, symbol]) => symbol !== null || type === "epsilon-nfa")
          .map(([from, symbol, to]): [string, string | null, string] => [
            `q${from % size}`,
            symbol,
            `q${to % size}`,
          ]),
        states,
      )
    })

export const wordArbitrary = fc.array(fc.constantFrom("a", "b"), {
  maxLength: 8,
})
