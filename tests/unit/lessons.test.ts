import katex from "katex"
import { expect, test } from "vitest"
import { findExample } from "../../src/data/examples/library"
import { lessons } from "../../src/data/lessons"
import bn from "../../src/i18n/messages/bn.json"
import en from "../../src/i18n/messages/en.json"

test("all lessons render their notation and reference real examples", () => {
  expect(lessons).toHaveLength(14)
  for (const lesson of lessons) {
    expect(() =>
      katex.renderToString(lesson.notation, { throwOnError: true }),
    ).not.toThrow()
    expect(findExample(lesson.example)).not.toBeNull()
    for (const messages of [en, bn]) {
      const item = (
        messages.lessons.items as Record<
          string,
          { steps: string[]; mistakes: string[]; practice: string[] }
        >
      )[lesson.slug]
      expect(item.steps.length).toBeGreaterThan(0)
      expect(item.mistakes.length).toBeGreaterThan(0)
      expect(item.practice.length).toBeGreaterThan(0)
    }
  }
})
