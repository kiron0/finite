import { expect, test } from "vitest"
import { simulate } from "../../src/lib/automata/engine/simulate"
import { tokenize } from "../../src/lib/automata/engine/tokenize"
import { validateInput } from "../../src/lib/automata/validation"
import { build } from "../fixtures/machines"

test("Bangla input symbols", () => {
  const machine = build(
    "dfa",
    ["ক", "খ"],
    ["q1"],
    [
      ["q0", "ক", "q1"],
      ["q0", "খ", "q0"],
      ["q1", "ক", "q1"],
      ["q1", "খ", "q0"],
    ],
  )
  expect(simulate(machine, "কখক").accepted).toBe(true)
  expect(simulate(machine, "কখ").accepted).toBe(false)
})

test("Bangla digits stay Bangla digits", () => {
  const machine = build(
    "dfa",
    ["০", "১"],
    ["q1"],
    [
      ["q0", "০", "q0"],
      ["q0", "১", "q1"],
      ["q1", "০", "q0"],
      ["q1", "১", "q1"],
    ],
  )
  expect(simulate(machine, "১০১").accepted).toBe(true)
  expect(validateInput("101", ["০", "১"]).errors[0].code).toBe("IN001")
})

test("combining characters stay inside one grapheme", () => {
  expect(tokenize("কাকি")).toEqual(["কা", "কি"])
  expect(tokenize("কা")).toEqual(["কা"])
  expect(tokenize("é")).toEqual(["é"])
})
