import { findExample } from "@/data/examples/library"
import { findLesson, lessons } from "@/data/lessons"
import { findProblem, problems } from "@/data/problems"
import {
  complement,
  minimizeDfa,
  subsetConstruction,
} from "@/lib/automata/algorithms"
import { simulate } from "@/lib/automata/engine/simulate"
import { verifySolution } from "@/lib/automata/verify"
import { expect, test } from "vitest"

test.each(lessons)(
  "$slug links to its ordered lesson and a runnable input",
  (lesson) => {
    const found = findLesson(lesson.slug)
    expect(found).toEqual({ lesson, index: lessons.indexOf(lesson) })
    const example = findExample(lesson.example)!
    const run = simulate(example.machine, lesson.input)
    expect(run.accepted).not.toBeNull()
    expect(run.consumedSymbols).toBe([...lesson.input].length)
  },
)

test.each(["", "unknown", "constructor", "__proto__"])(
  "unrecognized slug %j returns no content",
  (id) => {
    expect(findLesson(id)).toBeNull()
    expect(findProblem(id)).toBeNull()
    expect(findExample(id)).toBeNull()
  },
)

test.each(problems)(
  "$id accepts a minimized solution and grades all hidden cases",
  (problem) => {
    expect(findProblem(problem.id)).toBe(problem)
    const candidate = minimizeDfa(
      subsetConstruction(problem.reference).machine,
    ).machine
    const result = verifySolution(candidate, problem)
    expect(result).toMatchObject({
      status: "correct",
      counterexample: null,
      hiddenPassed: problem.hidden.length,
    })
    expect(result.samples).toEqual(
      problem.samples.map((sample) => ({ ...sample, actual: sample.expected })),
    )
  },
)

test.each(problems)(
  "$id gives the correct direction for a wrong empty word answer",
  (problem) => {
    const candidate = complement(problem.reference)
    const result = verifySolution(candidate, problem)
    expect(result).toMatchObject({
      status: "wrong",
      counterexample: [],
      hiddenPassed: 0,
      shouldAccept: simulate(problem.reference, []).accepted,
    })
    expect(result.samples.map((s) => s.actual)).toEqual(
      problem.samples.map((s) => !s.expected),
    )
  },
)

test.each(problems)(
  "$id distinguishes invalid machines from extra alphabet symbols",
  (problem) => {
    const candidate = {
      ...problem.reference,
      alphabet: [...problem.alphabet, "!"],
    }
    expect(verifySolution(candidate, problem)).toMatchObject({
      status: "alphabet",
      hiddenPassed: problem.hidden.length,
      counterexample: null,
    })
    const invalid = verifySolution(
      { ...candidate, initialStateId: null },
      problem,
    )
    expect(invalid).toMatchObject({
      status: "invalid",
      hiddenPassed: 0,
      counterexample: null,
    })
    expect(invalid.samples.map((s) => s.actual)).toEqual(
      problem.samples.map(() => null),
    )
  },
)

test("sample success alone cannot prove equivalence", () => {
  const problem = findProblem("ends-in-01")!
  const candidate = findExample("ends-in-1")!.machine
  const result = verifySolution(candidate, problem)
  expect(result.samples.every((s) => s.actual === s.expected)).toBe(true)
  expect(result).toMatchObject({
    status: "wrong",
    hiddenPassed: 2,
    counterexample: ["1"],
    shouldAccept: false,
  })
})
