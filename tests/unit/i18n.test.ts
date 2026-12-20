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

test("every validation code has a translation", async () => {
  const { validationCodes } = await import("../../src/types/validation")
  for (const code of validationCodes) {
    expect(en.validation[code]).toBeTruthy()
    expect(bn.validation[code]).toBeTruthy()
  }
})

test("all messages use valid ICU syntax and matching parameters", async () => {
  const { parse, TYPE } = await import("@formatjs/icu-messageformat-parser")
  const strings = (value: unknown, path = ""): [string, string][] =>
    typeof value === "string"
      ? [[path, value]]
      : Array.isArray(value)
        ? value.flatMap((item, i) => strings(item, `${path}.${i}`))
        : Object.entries(value as Record<string, unknown>).flatMap(
            ([key, item]) => strings(item, path ? `${path}.${key}` : key),
          )
  function parameters(message: string) {
    const names = new Set<string>()
    function visit(elements: ReturnType<typeof parse>) {
      for (const part of elements) {
        if (part.type === TYPE.literal || part.type === TYPE.pound) continue
        names.add(part.value)
        if ("options" in part)
          for (const option of Object.values(part.options)) visit(option.value)
        if ("children" in part) visit(part.children)
      }
    }
    visit(parse(message))
    return names
  }
  const bangla = new Map(strings(bn))
  for (const [path, message] of strings(en)) {
    expect(parameters(bangla.get(path)!), path).toEqual(parameters(message))
  }
})
