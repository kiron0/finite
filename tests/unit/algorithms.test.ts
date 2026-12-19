import { describe, expect, test } from "vitest"
import {
  analyze,
  complement,
  concatenate,
  DeterminismError,
  equivalence,
  inclusion,
  minimizeDfa,
  product,
  removeEpsilon,
  shortestAccepted,
  star,
  subsetConstruction,
} from "../../src/lib/automata/algorithms"
import { simulate } from "../../src/lib/automata/engine/simulate"
import {
  aStarBStar,
  build,
  endsInOne,
  endsInZeroOne,
  evenZeros,
} from "../fixtures/machines"

const accepts = (machine: Parameters<typeof simulate>[0], word: string) =>
  simulate(machine, word, { strict: false }).accepted

describe("subset construction", () => {
  test("builds a complete DFA with the empty subset when needed", () => {
    const result = subsetConstruction(endsInZeroOne)
    expect(result.machine.type).toBe("dfa")
    expect(result.subsets.map((row) => row.stateLabel)).toEqual([
      "{q0}",
      "{q0, q1}",
      "{q0, q2}",
    ])
    const partial = subsetConstruction(
      build("nfa", ["a", "b"], ["q1"], [["q0", "a", "q1"]]),
    )
    expect(partial.subsets.some((row) => row.stateLabel === "∅")).toBe(true)
    for (const word of ["", "01", "1101", "10"])
      expect(accepts(result.machine, word)).toBe(accepts(endsInZeroOne, word))
  })
  test("applies ε-closure for ε-NFAs", () => {
    const dfa = subsetConstruction(aStarBStar).machine
    for (const word of ["", "a", "ab", "aabb", "ba", "bba"])
      expect(accepts(dfa, word)).toBe(accepts(aStarBStar, word))
  })
})

describe("ε-removal", () => {
  test("preserves empty-string acceptance and the language", () => {
    const { machine, closures } = removeEpsilon(aStarBStar)
    expect(machine.transitions.every((edge) => edge.symbol !== null)).toBe(true)
    expect(closures[0].closure).toEqual(["q0", "q1"])
    for (const word of ["", "a", "ab", "ba", "abb"])
      expect(accepts(machine, word)).toBe(accepts(aStarBStar, word))
  })
})

describe("minimization", () => {
  test("merges equivalent states", () => {
    const redundant = build(
      "dfa",
      ["0", "1"],
      ["q1", "q2"],
      [
        ["q0", "0", "q0"],
        ["q0", "1", "q1"],
        ["q1", "0", "q0"],
        ["q1", "1", "q2"],
        ["q2", "0", "q0"],
        ["q2", "1", "q1"],
      ],
    )
    const result = minimizeDfa(redundant)
    expect(result.after).toBe(2)
    expect(result.steps.length).toBeGreaterThanOrEqual(0)
    expect(equivalence(result.machine, endsInOne).equivalent).toBe(true)
  })
  test("removes unreachable states and completes partial DFAs", () => {
    const machine = build(
      "dfa",
      ["a", "b"],
      ["q1"],
      [["q0", "a", "q1"]],
      ["q0", "q1", "q9"],
    )
    const result = minimizeDfa(machine)
    expect(result.unreachable).toEqual(["q9"])
    expect(result.completed).toBe(true)
  })
  test("rejects nondeterministic input", () => {
    expect(() => minimizeDfa(endsInZeroOne)).toThrow(DeterminismError)
  })
})

describe("equivalence and operations", () => {
  test("finds a shortest counterexample", () => {
    const result = equivalence(endsInOne, evenZeros)
    expect(result.equivalent).toBe(false)
    expect(result.counterexample).toEqual([])
    expect(result.acceptedBy).toBe("second")
  })
  test("product operations follow set semantics", () => {
    const both = product(endsInOne, evenZeros, "intersection")
    const either = product(endsInOne, evenZeros, "union")
    const diff = product(endsInOne, evenZeros, "difference")
    const sym = product(endsInOne, evenZeros, "symmetric-difference")
    for (const word of ["", "1", "01", "001", "0", "10"]) {
      const a = accepts(endsInOne, word)!
      const b = accepts(evenZeros, word)!
      expect(accepts(both, word)).toBe(a && b)
      expect(accepts(either, word)).toBe(a || b)
      expect(accepts(diff, word)).toBe(a && !b)
      expect(accepts(sym, word)).toBe(a !== b)
    }
  })
  test("complement flips acceptance over the alphabet", () => {
    const flipped = complement(endsInOne)
    for (const word of ["", "1", "10", "011"])
      expect(accepts(flipped, word)).toBe(!accepts(endsInOne, word))
  })
  test("concatenation and star", () => {
    const joined = concatenate(endsInOne, evenZeros)
    expect(accepts(joined, "1")).toBe(true)
    expect(accepts(joined, "10")).toBe(false)
    expect(accepts(joined, "100")).toBe(true)
    const repeated = star(build("dfa", ["a", "b"], ["q1"], [["q0", "a", "q1"]]))
    expect(accepts(repeated, "")).toBe(true)
    expect(accepts(repeated, "aaa")).toBe(true)
    expect(accepts(repeated, "ab")).toBe(false)
  })
  test("inclusion, emptiness, shortest word and analysis", () => {
    expect(
      inclusion(product(endsInOne, evenZeros, "intersection"), endsInOne)
        .included,
    ).toBe(true)
    expect(inclusion(endsInOne, evenZeros).included).toBe(false)
    expect(shortestAccepted(endsInZeroOne)).toEqual(["0", "1"])
    expect(
      shortestAccepted(build("nfa", ["a"], [], [["q0", "a", "q0"]])),
    ).toBeNull()
    const report = analyze(
      build(
        "epsilon-nfa",
        ["a"],
        ["q1"],
        [
          ["q0", null, "q1"],
          ["q1", null, "q0"],
        ],
      ),
    )
    expect(report.epsilonCycle).toBe(true)
    expect(report.infinite).toBe(false)
    expect(analyze(endsInOne).infinite).toBe(true)
  })
})
