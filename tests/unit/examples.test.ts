import { expect, test } from "vitest"
import { library } from "../../src/data/examples/library"
import { simulate } from "../../src/lib/automata/engine/simulate"
import { validateMachine } from "../../src/lib/automata/validation"

test("every example is valid and passes its own tests", () => {
  const slugs = new Set<string>()
  for (const example of library) {
    expect(slugs.has(example.slug)).toBe(false)
    slugs.add(example.slug)
    expect(validateMachine(example.machine).isValid).toBe(true)
    expect(example.testCases.some((test) => test.expected)).toBe(true)
    expect(example.testCases.some((test) => !test.expected)).toBe(true)
    for (const test of example.testCases)
      expect(
        simulate(example.machine, test.input).accepted,
        `${example.slug}: ${test.input.join("")}`,
      ).toBe(test.expected)
  }
})
