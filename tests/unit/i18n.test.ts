import { expect, test } from "vitest"
import bn from "../../src/i18n/messages/bn.json"
import en from "../../src/i18n/messages/en.json"

function keys(value: Record<string, unknown>, base = ""): string[] {
  return Object.entries(value)
    .flatMap(([key, entry]) =>
      typeof entry === "object" && entry !== null
        ? keys(entry as Record<string, unknown>, `${base}${key}.`)
        : [`${base}${key}`],
    )
    .sort()
}

test("English and Bangla expose the same message keys", () => {
  expect(keys(bn)).toEqual(keys(en))
  expect(bn.home.title).not.toBe(en.home.title)
})
