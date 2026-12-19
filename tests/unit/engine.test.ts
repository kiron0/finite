import { describe, expect, test } from "vitest"
import { epsilonClosure } from "../../src/lib/automata/engine/epsilon-closure"
import { simulate } from "../../src/lib/automata/engine/simulate"
import { indexTransitions } from "../../src/lib/automata/engine/transition-index"
import {
  aStarBStar,
  build,
  endsInOne,
  endsInZeroOne,
} from "../fixtures/machines"

describe("DFA", () => {
  test("accepts strings in the language", () => {
    expect(simulate(endsInOne, "101").accepted).toBe(true)
    expect(simulate(endsInOne, "0001").accepted).toBe(true)
  })
  test("rejects strings outside the language", () => {
    expect(simulate(endsInOne, "10").status).toBe("rejected")
  })
  test("accepts empty input when the initial state is accepting", () => {
    const machine = build("dfa", ["0"], ["q0"], [["q0", "0", "q0"]])
    expect(simulate(machine, "").accepted).toBe(true)
  })
  test("rejects empty input when the initial state is not accepting", () => {
    expect(simulate(endsInOne, "").accepted).toBe(false)
  })
  test("missing transitions make a strict DFA invalid", () => {
    const machine = build("dfa", ["0", "1"], ["q1"], [["q0", "1", "q1"]])
    expect(simulate(machine, "1").status).toBe("invalid")
  })
  test("conflicting transitions make a DFA invalid", () => {
    const machine = build(
      "dfa",
      ["0"],
      ["q1"],
      [
        ["q0", "0", "q0"],
        ["q0", "0", "q1"],
        ["q1", "0", "q1"],
      ],
    )
    expect(simulate(machine, "0", { strict: false }).status).toBe("invalid")
  })
  test("epsilon transitions make a DFA invalid", () => {
    const machine = build(
      "dfa",
      ["0"],
      ["q0"],
      [
        ["q0", "0", "q0"],
        ["q0", null, "q0"],
      ],
    )
    expect(simulate(machine, "0").status).toBe("invalid")
  })
  test("partial DFA rejects through an implicit sink", () => {
    const machine = build("dfa", ["0", "1"], ["q1"], [["q0", "1", "q1"]])
    expect(simulate(machine, "1", { strict: false }).accepted).toBe(true)
    const dead = simulate(machine, "01", { strict: false })
    expect(dead.accepted).toBe(false)
    expect(dead.steps.at(-1)?.explanationKey).toBe("deadEnd")
  })
})

describe("NFA", () => {
  test("supports multiple destinations", () => {
    const step = simulate(endsInZeroOne, "0").steps[1]
    expect(new Set(step.currentStates)).toEqual(new Set(["q0", "q1"]))
  })
  test("accepts when at least one path accepts", () => {
    expect(simulate(endsInZeroOne, "1101").accepted).toBe(true)
  })
  test("rejects when every path fails", () => {
    expect(simulate(endsInZeroOne, "0110").accepted).toBe(false)
  })
  test("handles missing transitions with an empty set", () => {
    const machine = build("nfa", ["a", "b"], ["q1"], [["q0", "a", "q1"]])
    const result = simulate(machine, "ab")
    expect(result.accepted).toBe(false)
    expect(result.steps.at(-1)?.currentStates).toEqual([])
  })
  test("deduplicates active states", () => {
    const machine = build(
      "nfa",
      ["a"],
      ["q1"],
      [
        ["q0", "a", "q1"],
        ["q0", "a", "q1"],
      ],
    )
    expect(simulate(machine, "a").steps[1].currentStates).toEqual(["q1"])
  })
})

describe("ε-NFA", () => {
  test("computes the initial closure", () => {
    expect(new Set(simulate(aStarBStar, "").steps[0].currentStates)).toEqual(
      new Set(["q0", "q1"]),
    )
  })
  test("computes the closure after each transition", () => {
    const machine = build(
      "epsilon-nfa",
      ["a"],
      ["q2"],
      [
        ["q0", "a", "q1"],
        ["q1", null, "q2"],
      ],
    )
    expect(new Set(simulate(machine, "a").steps[1].currentStates)).toEqual(
      new Set(["q1", "q2"]),
    )
  })
  test("handles ε self-loops", () => {
    const machine = build("epsilon-nfa", ["a"], ["q0"], [["q0", null, "q0"]])
    expect(simulate(machine, "").accepted).toBe(true)
  })
  test("handles ε-cycles without infinite traversal", () => {
    const machine = build(
      "epsilon-nfa",
      ["a"],
      ["q2"],
      [
        ["q0", null, "q1"],
        ["q1", null, "q0"],
        ["q1", null, "q2"],
        ["q2", null, "q0"],
      ],
    )
    const index = indexTransitions(machine.transitions)
    expect(epsilonClosure(["q0"], index).states.size).toBe(3)
    expect(simulate(machine, "").accepted).toBe(true)
  })
  test("accepts the empty input through ε-transitions", () => {
    expect(simulate(aStarBStar, "").accepted).toBe(true)
    expect(simulate(aStarBStar, "aabb").accepted).toBe(true)
    expect(simulate(aStarBStar, "ba").accepted).toBe(false)
  })
  test("stops at the work limit instead of guessing", () => {
    const result = simulate(aStarBStar, "ab".repeat(50), { maxOperations: 10 })
    expect(result.status).toBe("limit-exceeded")
    expect(result.accepted).toBeNull()
  })
})

describe("edge cases", () => {
  test("cancellation, invalid structure and tokens", async () => {
    const { runtimeGraph } =
      await import("../../src/lib/automata/engine/runtime-graph")
    const { tokenize } = await import("../../src/lib/automata/engine/tokenize")
    const controller = new AbortController()
    controller.abort()
    expect(simulate(endsInOne, "1", { signal: controller.signal }).status).toBe(
      "cancelled",
    )
    expect(simulate({ ...endsInOne, initialStateId: null }, "1").status).toBe(
      "invalid",
    )
    const dangling = structuredClone(endsInOne)
    dangling.transitions.push({ id: "t0", from: "q0", to: "q1", symbol: "0" })
    expect(simulate(dangling, "1").status).toBe("invalid")
    const ghost = structuredClone(endsInOne)
    ghost.transitions.push({ id: "g", from: "q0", to: "nowhere", symbol: "0" })
    expect(simulate(ghost, "1").status).toBe("invalid")
    expect(simulate(endsInOne, "2").status).toBe("invalid")
    expect(simulate(endsInOne, ["1", "0"]).accepted).toBe(false)
    expect(tokenize("  a  bb ", "token")).toEqual(["a", "bb"])
    expect(tokenize("   ", "token")).toEqual([])
    const long = simulate(endsInOne, "1".repeat(30))
    const windowed = runtimeGraph(endsInOne, long.steps, 30)
    expect(windowed.start).toBeGreaterThan(0)
    expect(runtimeGraph(endsInOne, long.steps, 30, true, true).start).toBe(0)
  })
})
