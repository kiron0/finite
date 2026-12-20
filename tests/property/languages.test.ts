import { findExample, library } from "@/data/examples/library"
import {
  analyze,
  concatenate,
  equivalence,
  inclusion,
  product,
  star,
  type ProductOperation,
} from "@/lib/automata/algorithms"
import { simulate } from "@/lib/automata/engine/simulate"
import { validateMachine } from "@/lib/automata/validation"
import { expect, test } from "vitest"
import { build } from "../fixtures/machines"
import { wordsThrough } from "../fixtures/words"

const languages: Record<string, (word: string) => boolean> = {
  "ends-in-1": (w) => w.endsWith("1"),
  "ends-in-01": (w) => w.endsWith("01"),
  "even-zeros": (w) => w.replaceAll("1", "").length % 2 === 0,
  "odd-ones": (w) => w.replaceAll("0", "").length % 2 === 1,
  "contains-101": (w) => w.includes("101"),
  "starts-with-0": (w) => w.startsWith("0"),
  "length-divisible-by-3": (w) => w.length % 3 === 0,
  "no-consecutive-1s": (w) => !w.includes("11"),
  "exactly-two-zeros": (w) => w.replaceAll("1", "").length === 2,
  "binary-divisible-by-3": (w) => parseInt(w || "0", 2) % 3 === 0,
  "nfa-ends-in-01": (w) => w.endsWith("01"),
  "nfa-contains-ab": (w) => w.includes("ab"),
  "nfa-ab-or-ba": (w) => /ab|ba/.test(w),
  "nfa-third-from-end-1": (w) => w.at(-3) === "1",
  "nfa-starts-or-ends-with-a": (w) => w.startsWith("a") || w.endsWith("a"),
  "a-star-b-star": (w) => /^a*b*$/.test(w),
  "a-or-b-star": (w) => /^[ab]*$/.test(w),
  "ab-or-cd": (w) => w === "ab" || w === "cd",
  "optional-prefix": (w) => /^a?b+$/.test(w),
  "empty-string": (w) => w === "" || w === "a",
  "epsilon-cycle": (w) => /^a+$/.test(w),
  "bangla-ends-in-ka": (w) => w.endsWith("ক"),
  "bangla-even-ka": (w) => w.replaceAll("খ", "").length % 2 === 0,
  "bangla-binary-ends-in-1": (w) => w.endsWith("১"),
  "bangla-contains-kakha": (w) => w.includes("কখ"),
  "bangla-odd-ones": (w) => w.replaceAll("০", "").length % 2 === 1,
}

test.each(library)(
  "$slug agrees with its language on all short inputs",
  ({ slug, machine }) => {
    const accepts = languages[slug]
    const words = wordsThrough(
      machine.alphabet,
      machine.alphabet.length > 2 ? 4 : 6,
    )
    for (const word of words) {
      const text = word.join("")
      expect(simulate(machine, text).accepted, text || "ε").toBe(accepts(text))
    }
    expect(analyze(machine).shortest).toEqual(
      words.find((word) => accepts(word.join(""))),
    )
  },
)

const operands = [
  ...[
    "ends-in-1",
    "even-zeros",
    "ends-in-01",
    "nfa-ends-in-01",
    "nfa-third-from-end-1",
  ].map((name) => ({
    name,
    machine: findExample(name)!.machine,
    accepts: languages[name],
  })),
  {
    name: "empty language",
    machine: build("nfa", ["0", "1"], [], []),
    accepts: () => false,
  },
  {
    name: "zero star",
    machine: build(
      "epsilon-nfa",
      ["0"],
      ["q1"],
      [
        ["q0", null, "q1"],
        ["q1", "0", "q1"],
      ],
    ),
    accepts: (w: string) => /^0*$/.test(w),
  },
  {
    name: "one",
    machine: build("nfa", ["1"], ["q1"], [["q0", "1", "q1"]]),
    accepts: (w: string) => w === "1",
  },
]
const operations: Record<
  ProductOperation,
  (a: boolean, b: boolean) => boolean
> = {
  union: (a, b) => a || b,
  intersection: (a, b) => a && b,
  difference: (a, b) => a && !b,
  "symmetric-difference": (a, b) => a !== b,
}

for (const left of operands) {
  const { machine, accepts } = left
  const words = wordsThrough(machine.alphabet, 5).map((word) => word.join(""))
  test(`Kleene star of ${left.name} accepts exactly the segmentable words`, () => {
    const repeated = star(machine)
    function segmentable(word: string): boolean {
      if (!word) return true
      for (let i = 1; i <= word.length; i++) {
        if (accepts(word.slice(0, i)) && segmentable(word.slice(i))) return true
      }
      return false
    }
    for (const word of words)
      expect(simulate(repeated, word).accepted, word || "ε").toBe(
        segmentable(word),
      )
  })

  for (const right of operands) {
    const pair = `${left.name} and ${right.name}`
    const alphabet = [
      ...new Set([...machine.alphabet, ...right.machine.alphabet]),
    ]
    const inputs = wordsThrough(alphabet, 5)
    const cases = inputs.map((input) => {
      const word = input.join("")
      return { input, word, a: accepts(word), b: right.accepts(word) }
    })
    test(`shortest witnesses for ${pair}`, () => {
      const difference = cases.find(({ a, b }) => a !== b)
      const excluded = cases.find(({ a, b }) => a && !b)
      expect(equivalence(machine, right.machine)).toMatchObject({
        alphabet,
        equivalent: !difference,
        counterexample: difference?.input ?? null,
        acceptedBy: difference ? (difference.a ? "first" : "second") : null,
      })
      expect(inclusion(machine, right.machine)).toEqual({
        included: !excluded,
        counterexample: excluded?.input ?? null,
      })
    })

    test.each(Object.keys(operations) as ProductOperation[])(
      `%s of ${pair}`,
      (operation) => {
        const result = product(machine, right.machine, operation)
        expect(result.alphabet).toEqual(alphabet)
        expect(validateMachine(result).errors).toEqual([])
        expect(analyze(result).unreachable).toEqual([])
        for (const { word, a, b } of cases) {
          expect(simulate(result, word).accepted, word || "ε").toBe(
            operations[operation](a, b),
          )
        }
      },
    )

    test(`concatenation of ${pair} checks every split including empty parts`, () => {
      const joined = concatenate(machine, right.machine)
      expect(validateMachine(joined).errors).toEqual([])
      for (const { word } of cases) {
        const splits = Array.from({ length: word.length + 1 }, (_, i) => i)
        const expected = splits.some(
          (i) => accepts(word.slice(0, i)) && right.accepts(word.slice(i)),
        )
        expect(simulate(joined, word).accepted, word || "ε").toBe(expected)
      }
    })
  }
}
