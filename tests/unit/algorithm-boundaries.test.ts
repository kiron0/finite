import { problems } from "@/data/problems"
import {
  analyze,
  concatenate,
  DeterminismError,
  LimitError,
  minimizeDfa,
  shortestAccepted,
  star,
  subsetConstruction,
} from "@/lib/automata/algorithms"
import {
  alphabetOf,
  letterName,
  setLabel,
  sortedIds,
} from "@/lib/automata/algorithms/shared"
import { blankMachine } from "@/lib/automata/edit"
import { computationTree } from "@/lib/automata/engine/computation-tree"
import { simulate } from "@/lib/automata/engine/simulate"
import { runAlgorithm } from "@/lib/automata/run"
import { verifySolution } from "@/lib/automata/verify"
import { expect, test, vi } from "vitest"
import {
  aStarBStar,
  build,
  endsInOne,
  endsInZeroOne,
} from "../fixtures/machines"

test.each([null, "unknown"])(
  "missing initial state %j yields the empty language for graph searches",
  (initialStateId) => {
    const machine = { ...endsInOne, initialStateId }
    expect(shortestAccepted(machine)).toBeNull()
    expect(analyze(machine)).toMatchObject({
      empty: true,
      infinite: false,
      reachable: [],
      unreachable: ["q0", "q1"],
    })
    expect(subsetConstruction(machine).subsets).toMatchObject([
      { states: [], stateLabel: "∅", accepting: false },
    ])
    expect(() => minimizeDfa(machine)).toThrow(DeterminismError)
  },
)

test("empty operands produce no bridges, and star still accepts the empty word", () => {
  const blank = blankMachine()
  expect(computationTree(blank, ["1"])).toEqual({ nodes: [], truncated: false })
  expect(concatenate(blank, endsInOne).initialStateId).toBeNull()
  const joined = concatenate(endsInOne, blank)
  expect(joined.transitions.some((t) => t.symbol === null)).toBe(false)
  expect(analyze(joined).empty).toBe(true)
  const repeated = star(blank)
  expect(repeated.transitions).toEqual([])
  expect(simulate(repeated, "").accepted).toBe(true)
  expect(simulate(repeated, "0").accepted).toBe(false)
})

test("minimization discards dangling edges without losing valid moves", () => {
  const machine = structuredClone(endsInOne)
  machine.transitions.push(
    { id: "bad", from: "q0", to: "gone", symbol: "1" },
    { id: "other", from: "gone", to: "q1", symbol: "0" },
  )
  expect(minimizeDfa(machine)).toEqual(minimizeDfa(endsInOne))
})

test("normalized symbols cannot disguise conflicting destinations", () => {
  const machine = build(
    "dfa",
    ["é"],
    ["q1"],
    [
      ["q0", "é", "q1"],
      ["q0", "e\u0301", "q0"],
    ],
  )
  expect(() => minimizeDfa(machine)).toThrow(DeterminismError)
  expect(() => minimizeDfa(aStarBStar)).toThrow(DeterminismError)
})

test("subset limit permits exactly as many distinct states as needed", () => {
  expect(subsetConstruction(endsInZeroOne, { limit: 3 }).subsets).toHaveLength(
    3,
  )
  expect(() => subsetConstruction(endsInZeroOne, { limit: 2 })).toThrow(
    LimitError,
  )
  expect(() => subsetConstruction(endsInZeroOne, { limit: 0 })).toThrow(
    LimitError,
  )
})

test.each([
  [0, "A"],
  [25, "Z"],
  [26, "AA"],
  [51, "AZ"],
  [52, "BA"],
  [701, "ZZ"],
  [702, "AAA"],
])("subset %i has label %s", (i, expected) => {
  expect(letterName(i)).toBe(expected)
})

test("subset helpers keep alphabet order, normalize Unicode and fall back to ids for unlabeled members", () => {
  expect(
    alphabetOf(
      { ...endsInOne, alphabet: ["", "é", "ε", "1"] },
      { ...endsInOne, alphabet: ["e\u0301", "0"] },
    ),
  ).toEqual(["é", "1", "0"])
  expect(setLabel(["a", "b"], new Map([["a", "start"]]))).toBe("{start, b}")
  expect(sortedIds(["c", "b", "a"], new Map([["c", 1]]))).toEqual([
    "a",
    "b",
    "c",
  ])
})

function suffixMachine(length: number) {
  const states = Array.from({ length: length + 1 }, (_, i) => "q" + i)
  const machine = build(
    "nfa",
    ["0", "1"],
    [],
    [
      ["q0", "0", "q0"],
      ["q0", "1", "q0"],
      ["q0", "1", "q1"],
    ],
    states,
  )
  for (let i = 1; i < length; i++)
    for (const symbol of machine.alphabet)
      machine.transitions.push({
        id: `step-${i}-${symbol}`,
        from: states[i],
        to: states[i + 1],
        symbol,
      })
  return machine
}

test("exponential subset growth returns inconclusive results from search, dispatch and practice", () => {
  const machine = suffixMachine(13)
  expect(() => shortestAccepted(machine)).toThrow(LimitError)
  expect(runAlgorithm({ op: "subset", machine })).toEqual({
    ok: false,
    error: "limit",
  })
  expect(verifySolution(machine, problems[0])).toMatchObject({
    status: "limit",
    counterexample: null,
  })
})

test("unexpected computation failures propagate from verification and are classified by the dispatcher", () => {
  const machine = {
    ...endsInOne,
    get transitions(): never {
      throw new Error("unreadable transitions")
    },
  }
  expect(runAlgorithm({ op: "minimize", machine })).toEqual({
    ok: false,
    error: "unknown",
  })
  expect(() =>
    verifySolution(endsInOne, {
      ...problems[0],
      reference: machine,
      hidden: [],
    }),
  ).toThrow("unreadable transitions")
})

test("worker preserves request ids across successful and failed jobs", async () => {
  const postMessage = vi.fn()
  const worker = { postMessage, onmessage: vi.fn() }
  vi.stubGlobal("self", worker)
  try {
    await import("@/workers/automata.worker")
    worker.onmessage({
      data: { id: 11, request: { op: "emptiness", machine: endsInOne } },
    })
    worker.onmessage({
      data: { id: 22, request: { op: "minimize", machine: endsInZeroOne } },
    })
    expect(postMessage).toHaveBeenCalledTimes(2)
    expect(postMessage.mock.calls[0][0]).toMatchObject({
      id: 11,
      response: {
        ok: true,
        value: { shortest: ["1"], analysis: { empty: false, infinite: true } },
      },
    })
    expect(postMessage.mock.calls[1][0]).toEqual({
      id: 22,
      response: { ok: false, error: "determinism" },
    })
  } finally {
    vi.unstubAllGlobals()
  }
})

function counter(size: number, counted: string) {
  const ids = Array.from({ length: size }, (_, i) => "q" + i)
  const alphabet = ["0", "1"]
  return build(
    "dfa",
    alphabet,
    [],
    ids.flatMap((state, i) =>
      alphabet.map((symbol): [string, string, string] => [
        state,
        symbol,
        symbol === counted ? ids[(i + 1) % size] : state,
      ]),
    ),
  )
}

test("pair search can visit exactly 5000 reachable pairs but reports a limit beyond that", () => {
  const machine = counter(50, "0")
  expect(
    runAlgorithm({ op: "equivalence", machine, other: counter(100, "1") }),
  ).toMatchObject({
    ok: true,
    value: { equivalent: true, pairsExplored: 5000 },
  })
  expect(
    runAlgorithm({ op: "equivalence", machine, other: counter(101, "1") }),
  ).toEqual({ ok: false, error: "limit" })
})

test.each(["q0", "q4"])(
  "partition refinement handles unequal and pending blocks when q3 goes to %s on zero",
  (target) => {
    const machine = build(
      "dfa",
      ["0", "1"],
      ["q4"],
      [
        ["q0", "0", "q1"],
        ["q0", "1", "q2"],
        ["q1", "0", "q4"],
        ["q1", "1", "q3"],
        ["q2", "0", "q4"],
        ["q2", "1", "q4"],
        ["q3", "0", target],
        ["q3", "1", "q0"],
        ["q4", "0", "q4"],
        ["q4", "1", "q4"],
      ],
      ["q0", "q1", "q2", "q3", "q4"],
    )
    const result = minimizeDfa(machine)
    expect(result.after).toBe(5)
    expect(result.steps).toHaveLength(3)
    expect(result.partitions).toEqual(["{q0}", "{q1}", "{q2}", "{q3}", "{q4}"])
    expect(result.mapping.map((row) => row.block)).toEqual([
      "m0",
      "m1",
      "m2",
      "m3",
      "m4",
    ])
    for (const { from, symbol, to } of machine.transitions) {
      expect(result.machine.transitions).toContainEqual(
        expect.objectContaining({
          from: from.replace("q", "m"),
          symbol,
          to: to.replace("q", "m"),
        }),
      )
    }
  },
)
