import { expect, test } from "vitest"
import { findExample } from "../../src/data/examples/library"
import { problems } from "../../src/data/problems"
import { verifySolution } from "../../src/lib/automata/verify"

test("reference solutions verify and wrong ones get a real counterexample", () => {
  for (const problem of problems) {
    expect(verifySolution(problem.reference, problem).status).toBe("correct")
    for (const sample of problem.samples)
      expect(
        verifySolution(problem.reference, problem).samples.find(
          (s) => s === sample || s.input === sample.input,
        )?.actual,
      ).toBe(sample.expected)
  }
  const wrong = verifySolution(findExample("ends-in-1")!.machine, problems[0])
  expect(wrong.status).toBe("wrong")
  expect(wrong.counterexample).not.toBeNull()
})
