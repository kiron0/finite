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

test("every validation code is translated with matching parameters", async () => {
  const { validationCodes } = await import("../../src/types/validation")
  const vars = (message: string) =>
    [
      ...new Set(
        [...message.matchAll(/\{([a-zA-Z]+)(?:\s*[,}])/g)].map(
          (match) => match[1],
        ),
      ),
    ].sort()
  for (const code of validationCodes) {
    expect(en.validation[code]).toBeTruthy()
    expect(bn.validation[code]).toBeTruthy()
    expect(vars(bn.validation[code])).toEqual(vars(en.validation[code]))
  }
})
