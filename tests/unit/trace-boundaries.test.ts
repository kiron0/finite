import { computationTree } from "@/lib/automata/engine/computation-tree"
import { runtimeGraph } from "@/lib/automata/engine/runtime-graph"
import { simulate } from "@/lib/automata/engine/simulate"
import { tokenize } from "@/lib/automata/engine/tokenize"
import { validateInput, validateMachine } from "@/lib/automata/validation"
import { expect, test, vi } from "vitest"
import {
  aStarBStar,
  build,
  endsInOne,
  endsInZeroOne,
} from "../fixtures/machines"

test.each([
  ["e\u0301", "é"],
  ["A\u030a", "Å"],
  ["가", "가"],
  ["কি", "কি"],
  ["👨‍👩‍👦", "👨‍👩‍👦"],
  ["🇧🇩", "🇧🇩"],
  ["👍🏽", "👍🏽"],
  ["1️⃣", "1️⃣"],
])("consumes %s as one normalized grapheme at every step", (raw, symbol) => {
  const machine = build("dfa", [symbol], ["q0"], [["q0", raw, "q0"]])
  expect(validateMachine(machine).isValid).toBe(true)
  const input = raw.repeat(2)
  expect(validateInput(input, [symbol]).tokens).toEqual([symbol, symbol])
  const result = simulate(machine, input)
  expect(result.accepted).toBe(true)
  expect(
    result.steps.map(({ symbol, inputPosition, remainingInput }) => [
      symbol,
      inputPosition,
      remainingInput,
    ]),
  ).toEqual([
    [null, 0, [symbol, symbol]],
    [symbol, 1, [symbol]],
    [symbol, 2, []],
  ])
})

test.each([" ", "\t", "\r\n", "\u00a0", "\u2003", "  \n "])(
  "token mode handles separator %j",
  (separator) => {
    const machine = build(
      "nfa",
      ["if", "then"],
      ["q2"],
      [
        ["q0", "if", "q1"],
        ["q1", "then", "q2"],
      ],
    )
    const input = ["", "if", "then", ""].join(separator)
    expect(simulate(machine, input, { mode: "token" }).accepted).toBe(true)
    expect(simulate(machine, input).status).toBe("invalid")
    expect(tokenize([input], "token")).toEqual([input])
    expect(
      validateInput(input, machine.alphabet, {
        mode: "token",
        maxTokens: 1,
      }).errors.map((e) => e.code),
    ).toEqual(["IN002"])
  },
)

test("reports all invalid positions by grapheme with one-based display values", () => {
  const input = validateInput(
    ["কি", "z", "ε", "\ud800", "e\u0301", "\udfff"],
    ["কি", "é"],
  )
  expect(
    input.errors.map((e) => [
      e.inputIndex,
      e.code,
      e.params?.position,
      e.symbols,
    ]),
  ).toEqual([
    [1, "IN001", 2, ["z"]],
    [2, "IN005", 3, ["ε"]],
    [3, "IN006", 4, ["\ud800"]],
    [5, "IN006", 6, ["\udfff"]],
  ])
})

test("raw input limit is enforced before whitespace is discarded", () => {
  const exact = " ".repeat(100000)
  expect(validateInput(exact, [], { mode: "token" }).isValid).toBe(true)
  expect(validateInput(exact + " ", [], { mode: "token" })).toMatchObject({
    tokens: [],
    errors: [{ code: "IN002" }],
  })
  expect(simulate(endsInOne, exact, { mode: "token" }).accepted).toBe(false)
  expect(simulate(endsInOne, exact + " ", { mode: "token" })).toMatchObject({
    status: "limit-exceeded",
    accepted: null,
    steps: [],
  })
})

test.each([0, 1, 2, 9999, 10000])(
  "permits exactly %i tokens under a custom bound",
  (maxTokens) => {
    const input = "1".repeat(maxTokens)
    expect(validateInput(input, ["1"], { maxTokens }).isValid).toBe(true)
    expect(
      validateInput(input + "1", ["1"], { maxTokens }).errors.map(
        (e) => e.code,
      ),
    ).toEqual(["IN002"])
  },
)

test.each([
  { reason: "missing start", initialStateId: "ghost" },
  {
    reason: "duplicate state",
    states: [...endsInOne.states, endsInOne.states[0]],
  },
  { reason: "normalized duplicate", alphabet: ["1", "0", "é", "e\u0301"] },
  { reason: "empty symbol", alphabet: ["1", "0", ""] },
  { reason: "literal epsilon", alphabet: ["0", "1", "ε"] },
  {
    reason: "dangling source",
    transitions: [{ ...endsInOne.transitions[0], from: "ghost" }],
  },
  {
    reason: "foreign edge symbol",
    transitions: [{ ...endsInOne.transitions[0], symbol: "x" }],
  },
  {
    reason: "duplicate edge id",
    transitions: [...endsInOne.transitions, endsInOne.transitions[0]],
  },
])(
  "refuses $reason before consuming input even in partial mode",
  ({ reason, ...changes }) => {
    const machine = { ...endsInOne, ...changes }
    expect(validateMachine(machine, { strict: false }).isValid, reason).toBe(
      false,
    )
    expect(simulate(machine, "1", { strict: false })).toMatchObject({
      status: "invalid",
      accepted: null,
      steps: [],
      consumedSymbols: 0,
      finalStates: [],
    })
  },
)

test.each([
  { machine: endsInOne, input: "10", budget: 4 },
  { machine: endsInZeroOne, input: "0", budget: 3 },
  { machine: aStarBStar, input: "", budget: 3 },
  { machine: aStarBStar, input: "a", budget: 9 },
  { machine: build("nfa", ["a"], [], []), input: "a", budget: 1 },
])(
  "work budget $budget permits exactly $machine.type on '$input'",
  ({ machine, input, budget }) => {
    const full = simulate(machine, input, { maxOperations: budget })
    expect(full.accepted).not.toBeNull()
    const stopped = simulate(machine, input, { maxOperations: budget - 1 })
    expect(stopped).toMatchObject({
      status: "limit-exceeded",
      accepted: null,
      consumedSymbols: Math.max(0, input.length - 1),
    })
    expect(stopped.steps).toEqual(full.steps.slice(0, -1))
  },
)

test("mid-run cancellation preserves only completed steps", () => {
  const signal = new AbortController().signal
  const aborted = vi
    .spyOn(signal, "aborted", "get")
    .mockReturnValueOnce(false)
    .mockReturnValueOnce(false)
    .mockReturnValue(true)
  try {
    const result = simulate(endsInOne, "101", { signal })
    expect(result).toMatchObject({
      status: "cancelled",
      accepted: null,
      consumedSymbols: 1,
      finalStates: ["q1"],
    })
    expect(result.steps.at(-1)?.remainingInput).toEqual(["0", "1"])
  } finally {
    aborted.mockRestore()
  }
})

test("dead ends preserve the unread tape and stop before later symbols", () => {
  const input = ["a", "b", "a", "b"]
  const result = simulate(aStarBStar, input)
  input.length = 0
  expect(result).toMatchObject({
    status: "rejected",
    consumedSymbols: 3,
    finalStates: [],
  })
  expect(result.steps[3]).toMatchObject({
    explanationKey: "deadEnd",
    previousStates: ["q1"],
    currentStates: [],
    remainingInput: ["b"],
  })
  expect(result.steps[0].remainingInput).toEqual(["a", "b", "a", "b"])
})

test.each([0, 1, 2, 3, 4])(
  "a computation tree capped at %i nodes retains valid parents",
  (limit) => {
    const { nodes, truncated } = computationTree(endsInOne, ["1", "0"], limit)
    expect(truncated).toBe(limit < 3)
    expect(nodes.map((n) => [n.parent, n.depth, n.inputPosition])).toEqual(
      [
        [null, 0, 0],
        [0, 1, 1],
        [1, 2, 2],
      ].slice(0, limit),
    )
  },
)

test.each([39, 40, 41, 61])(
  "overview keeps adjacent layers with %i parallel states",
  (count) => {
    const ids = Array.from({ length: count }, (_, i) => "q" + i)
    const machine = build(
      "nfa",
      ["a"],
      ["q0"],
      [
        ...ids.map((id): [string, string, string] => ["q0", "a", id]),
        ...ids.slice(1).map((id): [string, string, string] => [id, "a", id]),
      ],
    )
    const { steps } = simulate(machine, "aaa")
    const { graph, start, active, traversed } = runtimeGraph(
      machine,
      steps,
      3,
      true,
      true,
    )
    expect(start).toBe(count === 39 ? 0 : count === 40 ? 1 : 2)
    expect(active).toHaveLength(count)
    expect(traversed).toHaveLength(count * 2 - 1)
    const visits = new Set(graph.states.map((s) => s.id))
    expect(
      graph.transitions.every(
        (edge) => visits.has(edge.from) && visits.has(edge.to),
      ),
    ).toBe(true)
  },
)

test.each([0, 3, 4, 8])(
  "compact seeking at %i keeps at most three past steps",
  (position) => {
    const { steps } = simulate(endsInOne, "01010101")
    const { graph, start, active } = runtimeGraph(
      endsInOne,
      steps,
      position,
      true,
    )
    expect(start).toBe(Math.max(0, position - 3))
    expect(graph.states).toHaveLength(Math.min(4, position + 1))
    expect(graph.states[0].position.x).toBe(0)
    expect(graph.states.at(-1)?.position.x).toBe(96 * Math.min(3, position))
    expect(active).toEqual([graph.states.at(-1)?.id])
  },
)
