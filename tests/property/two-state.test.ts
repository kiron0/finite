import {
  analyze,
  complement,
  minimizeDfa,
  removeEpsilon,
  subsetConstruction,
} from "@/lib/automata/algorithms"
import { computationTree } from "@/lib/automata/engine/computation-tree"
import { simulate } from "@/lib/automata/engine/simulate"
import { validateMachine } from "@/lib/automata/validation"
import { previewRepair } from "@/lib/automata/validation/repair"
import type { Automaton } from "@/types/automata"
import { describe, expect, test } from "vitest"
import { build } from "../fixtures/machines"
import { wordsThrough } from "../fixtures/words"

const states = ["q0", "q1"]
const subsets = [[], ["q0"], ["q1"], states]
const bits = ["0", "1"]
const binaryWords = wordsThrough(bits, 4)
const unaryWords = wordsThrough(["a"], 7)
type Edge = [string, string | null, string]

function checkLanguage(
  machine: Automaton,
  words: string[][],
  expected: boolean[],
  strict = true,
) {
  const actual = words.map(
    (word) => simulate(machine, word, { strict }).accepted,
  )
  expect(actual, machine.id).toEqual(expected)
}

const destinations = [...states, "sink"]
const binaryTables = destinations.flatMap((a) =>
  destinations.flatMap((b) =>
    destinations.flatMap((c) => destinations.map((d) => [a, b, c, d])),
  ),
)
const shortWords = wordsThrough(bits, 2)

for (const finals of subsets) {
  const name = finals.join(",") || "∅"
  describe(`binary DFA with finals {${name}}`, () => {
    test.each(binaryTables.map((table) => ({ table })))(
      "targets $table in state then symbol order",
      ({ table }) => {
        const edges: Edge[] = []
        for (const [index, target] of table.entries()) {
          if (target !== "sink")
            edges.push([states[Math.floor(index / 2)], bits[index % 2], target])
        }
        const machine = build("dfa", bits, finals, edges, states)
        function accepts(word: string[]) {
          let state = "q0"
          for (const symbol of word) {
            if (state === "sink") return false
            state = table[(state === "q0" ? 0 : 2) + Number(symbol)]
          }
          return finals.includes(state)
        }
        const expected = binaryWords.map(accepts)
        checkLanguage(machine, binaryWords, expected, false)
        const report = validateMachine(machine)
        expect(report.isValid).toBe(!table.includes("sink"))
        expect(report.errors.map((issue) => issue.code)).toEqual(
          table.filter((t) => t === "sink").map(() => "TR009"),
        )
        if (!report.isValid) {
          expect(simulate(machine, []).status).toBe("invalid")
          const repaired = previewRepair(machine, report.errors[0])!
          expect(validateMachine(repaired).isValid).toBe(true)
          checkLanguage(repaired, binaryWords, expected)
        }
        const minimal = minimizeDfa(machine)
        const residuals = shortWords.map((prefix) =>
          shortWords
            .map((suffix) => Number(accepts([...prefix, ...suffix])))
            .join(""),
        )
        expect(minimal.after).toBe(new Set(residuals).size)
        expect(minimal.completed).toBe(table.includes("sink"))
        expect(minimal.unreachable).toEqual(
          table.slice(0, 2).includes("q1") ? [] : ["q1"],
        )
        checkLanguage(minimal.machine, binaryWords, expected)
        checkLanguage(
          complement(machine),
          binaryWords,
          expected.map((value) => !value),
        )
        expect(analyze(machine).shortest).toEqual(
          binaryWords.find(accepts) ?? null,
        )
      },
    )
  })

  describe(`unary ε-NFA with finals {${name}}`, () => {
    const relations = subsets.flatMap((from0) =>
      subsets.map((from1) => [from0, from1]),
    )
    const cases = relations.flatMap((epsilon) =>
      relations.map((a) => ({ epsilon, a })),
    )
    test.each(cases)(
      "ε targets $epsilon and a targets $a",
      ({ epsilon, a }) => {
        const edges: Edge[] = []
        states.forEach((state, i) => {
          for (const target of epsilon[i]) edges.push([state, null, target])
          for (const target of a[i]) edges.push([state, "a", target])
        })
        const machine = build("epsilon-nfa", ["a"], finals, edges, states)
        function step(active: string[], relation: string[][]) {
          return states.filter((target) =>
            active.some((source) =>
              relation[states.indexOf(source)].includes(target),
            ),
          )
        }
        function close(active: string[]) {
          return [...new Set([...active, ...step(active, epsilon)])].sort()
        }
        let active = close(["q0"])
        const visits = unaryWords.map(() => {
          const current = active
          active = close(step(current, a))
          return current
        })
        const expected = visits.map((set) =>
          set.some((id) => finals.includes(id)),
        )
        const runs = unaryWords.map((word) => simulate(machine, word))
        expect(runs.map((run) => run.finalStates.toSorted())).toEqual(visits)
        expect(runs.map((run) => run.accepted)).toEqual(expected)
        expect(
          unaryWords.map((word) =>
            computationTree(machine, word).nodes.some(
              (node) => node.status === "accepting",
            ),
          ),
        ).toEqual(expected)

        const nfa = removeEpsilon(machine)
        expect(nfa.closures.map((row) => row.closure)).toEqual(
          states.map((state) => close([state])),
        )
        expect(
          nfa.machine.transitions.every((edge) => edge.symbol === "a"),
        ).toBe(true)
        checkLanguage(nfa.machine, unaryWords, expected)
        const dfa = subsetConstruction(machine)
        expect(dfa.subsets.map((row) => row.states.join(","))).toEqual([
          ...new Set(visits.map((set) => set.join(","))),
        ])
        checkLanguage(dfa.machine, unaryWords, expected)
        const shortest = unaryWords[expected.indexOf(true)] ?? null
        expect(analyze(machine)).toMatchObject({
          shortest,
          empty: shortest === null,
          infinite: expected.slice(4).some(Boolean),
          epsilonCycle:
            epsilon[0].includes("q0") ||
            epsilon[1].includes("q1") ||
            (epsilon[0].includes("q1") && epsilon[1].includes("q0")),
        })
      },
    )
  })
}
