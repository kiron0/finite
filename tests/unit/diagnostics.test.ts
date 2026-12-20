import { validateMachine } from "@/lib/automata/validation"
import { previewRepair } from "@/lib/automata/validation/repair"
import type { ValidationCode, ValidationIssue } from "@/types/validation"
import { expect, test } from "vitest"
import { build, endsInOne } from "../fixtures/machines"

function issue(
  code: ValidationCode,
  details: Partial<ValidationIssue> = {},
): ValidationIssue {
  return { id: code, code, messageKey: code, severity: "error", ...details }
}

test.each([
  { alphabet: [""], codes: ["AL003"] },
  { alphabet: [" "], codes: ["AL005"] },
  { alphabet: ["\t"], codes: ["AL005", "AL009"] },
  { alphabet: ["a\u0000"], codes: ["AL009"] },
  { alphabet: ["\udfff"], codes: ["AL009"] },
  { alphabet: ["ε"], codes: ["AL004"] },
  { alphabet: ["a", "a"], codes: ["AL002"] },
  { alphabet: ["é", "e\u0301"], codes: ["AL006"] },
])(
  "alphabet $alphabet produces $codes with offending symbols",
  ({ alphabet, codes }) => {
    const result = validateMachine(build("nfa", alphabet, ["q0"], []))
    expect(result.errors.map((e) => e.code)).toEqual(codes)
    for (const error of result.errors)
      expect(error.symbols).toEqual([alphabet.at(-1)])
  },
)

test("multi-grapheme warnings depend on token mode and list only ambiguous symbols", () => {
  const machine = build("nfa", ["if", "কি", "then", "🇧🇩"], ["q0"], [])
  expect(validateMachine(machine).warnings).toContainEqual(
    expect.objectContaining({ code: "AL008", symbols: ["if", "then"] }),
  )
  expect(
    validateMachine(machine, { tokenMode: true }).warnings.map((e) => e.code),
  ).not.toContain("AL008")
})

test("reports edge identity and empty symbols independently", () => {
  const machine = structuredClone(endsInOne)
  machine.transitions.push({ ...machine.transitions[0], symbol: "" })
  const report = validateMachine(machine)
  expect(report.errors.map((e) => e.code)).toEqual(["TR010", "TR005"])
  for (const error of report.errors)
    expect(error).toMatchObject({
      transitionIds: ["t0"],
      stateIds: ["q0", "q0"],
    })
})

test("state diagnostics distinguish blank, long and nonfinite labels or positions", () => {
  const machine = build("nfa", [], [], [], ["q0", "q1", "q2"])
  machine.states[0].label = "  "
  machine.states[1].label = "x".repeat(80)
  machine.states[2].label = "x".repeat(81)
  machine.states[2].position.y = Infinity
  const report = validateMachine(machine)
  expect(report.errors.map((e) => [e.code, e.stateIds])).toEqual([
    ["ST002", ["q0"]],
    ["ST013", ["q2"]],
  ])
  expect(
    report.warnings.filter((e) => e.code === "ST012").map((e) => e.stateIds),
  ).toEqual([["q2"]])
})

test("repair chooses a free normalized suffix and preserves existing labels", () => {
  const machine = build("nfa", [], [], [], ["q0", "q1", "q2", "q3"])
  const labels = ["é", " e\u0301 ", "é 2", "é 3"]
  machine.states.forEach((s, i) => (s.label = labels[i]))
  const duplicate = validateMachine(machine).errors[0]
  const fixed = previewRepair(machine, duplicate)!
  expect(validateMachine(fixed).isValid).toBe(true)
  expect(fixed.states[1].label.normalize()).toBe("é 4")
  expect(machine.states.map((s) => s.label)).toEqual(labels)
})

test.each(["ST003", "ST013"] as const)(
  "ignores stale %s after deleting the affected state",
  (code) => {
    expect(
      previewRepair(endsInOne, issue(code, { stateIds: ["gone"] })),
    ).toBeNull()
  },
)

test.each(["", " ", "ε", "x\t", "\ud800", "e\u0301"])(
  "does not silently insert invalid or redundant alphabet symbol %j",
  (symbol) => {
    const machine = build("nfa", ["é"], [], [])
    expect(
      previewRepair(machine, issue("TR003", { symbols: [symbol] })),
    ).toBeNull()
  },
)

test("rejects alphabet repair at capacity or without a symbol", () => {
  const machine = build(
    "nfa",
    Array.from({ length: 256 }, (_, i) => String(i)),
    [],
    [],
  )
  expect(
    previewRepair(machine, issue("TR003", { params: { symbol: "new" } })),
  ).toBeNull()
  expect(previewRepair(endsInOne, issue("TR003"))).toBeNull()
})

test("does not delete a transition after its matching duplicate disappeared or changed", () => {
  const machine = structuredClone(endsInOne)
  machine.transitions.push({ ...machine.transitions[0], id: "copy" })
  const warning = validateMachine(machine).warnings.find(
    (e) => e.code === "TR004",
  )!
  expect(previewRepair(endsInOne, warning)).toBeNull()
  machine.transitions[0].symbol = "1"
  expect(previewRepair(machine, warning)).toBeNull()
})

test("removing an unreachable state clears all incident edges and protects the start", () => {
  const machine = build(
    "nfa",
    ["a"],
    ["q0"],
    [
      ["q0", "a", "q0"],
      ["q1", "a", "q0"],
      ["q2", "a", "q1"],
      ["q1", "a", "q1"],
    ],
  )
  const warning = validateMachine(machine).warnings.find(
    (e) => e.code === "ST009" && e.stateIds?.[0] === "q1",
  )!
  expect(previewRepair(machine, warning)?.transitions).toEqual([
    machine.transitions[0],
  ])
  expect(
    previewRepair({ ...machine, initialStateId: "q1" }, warning),
  ).toBeNull()
})

test.each([
  ["dfa", "TR006"],
  ["nfa", "TR007"],
] as const)("ε repair upgrades %s once", (type, code) => {
  const machine = build(type, ["a"], ["q0"], [["q0", null, "q0"]])
  const error = validateMachine(machine).errors.find((e) => e.code === code)!
  const repaired = previewRepair(machine, error)!
  expect(validateMachine(repaired).isValid).toBe(true)
  expect(previewRepair(repaired, error)).toBeNull()
})

test("DFA completion avoids collisions in sink names and edge ids", () => {
  const machine = build(
    "dfa",
    ["a"],
    ["q0"],
    [["q0", "a", "q0"]],
    ["q0", "sink", "sink-2"],
  )
  machine.states[1].label = "∅"
  machine.states[2].label = "∅ 2"
  machine.transitions[0].id = "complete-0"
  const fixed = previewRepair(machine, issue("TR009"))!
  expect(fixed.states.at(-1)).toMatchObject({
    id: "sink-3",
    label: "∅ 3",
    isAccepting: false,
  })
  expect(validateMachine(fixed).errors).toEqual([])
  expect(previewRepair(fixed, issue("TR009"))).toBeNull()
})

test.each([
  [499, 10, true],
  [500, 1, false],
  [499, 11, false],
  [249, 20, true],
  [250, 20, false],
] as const)(
  "completion respects state and transition limits for %i states × %i symbols",
  (count, width, possible) => {
    const machine = build(
      "dfa",
      Array.from({ length: width }, (_, i) => String(i)),
      ["q0"],
      [],
      Array.from({ length: count }, (_, i) => "q" + i),
    )
    const fixed = previewRepair(machine, issue("TR009"))
    if (possible) {
      expect(fixed?.states).toHaveLength(count + 1)
      expect(fixed?.transitions).toHaveLength((count + 1) * width)
      expect(validateMachine(fixed!, { tokenMode: true }).isValid).toBe(true)
    } else expect(fixed).toBeNull()
  },
)

test.each([
  build("dfa", [], [], []),
  build("dfa", ["a"], [], [["q0", null, "q0"]]),
  build("nfa", ["a"], [], []),
])("declines inapplicable DFA completion %#", (machine) => {
  expect(previewRepair(machine, issue("TR009"))).toBeNull()
})
