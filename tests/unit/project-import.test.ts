import { deflateRawSync, inflateRawSync } from "node:zlib"
import { library } from "@/data/examples/library"
import {
  decodeSnapshot,
  encodeSnapshot,
} from "@/lib/automata/serializers/share"
import { parseProject } from "@/lib/automata/validation/schema"
import { expect, test } from "vitest"
import { endsInOne } from "../fixtures/machines"

const timestamp = "2026-12-20T12:30:45.123+06:00"
const project = {
  schemaVersion: 1,
  createdAt: timestamp,
  updatedAt: timestamp,
  machine: endsInOne,
}
const edge = endsInOne.transitions[0]
const state = endsInOne.states[0]
function parseMachine(changes: Record<string, unknown>) {
  return parseProject(
    JSON.stringify({ ...project, machine: { ...endsInOne, ...changes } }),
  )
}
const schemaError = { ok: false, code: "schema" }

for (const path of [
  "",
  "machine",
  "machine.states.0",
  "machine.states.0.position",
  "machine.transitions.0",
]) {
  function record(value: typeof project): Record<string, unknown> {
    return path
      ? path
          .split(".")
          .reduce<Record<string, unknown>>(
            (entry, key) => entry[key] as Record<string, unknown>,
            value,
          )
      : value
  }
  test(`strict schema rejects extra properties on ${path || "project"}`, () => {
    const draft = structuredClone(project)
    Object.assign(record(draft), { extra: true })
    expect(parseProject(JSON.stringify(draft))).toMatchObject(schemaError)
  })
  for (const field of Object.keys(record(project))) {
    const key = [path, field].filter(Boolean).join(".")
    test(`requires ${key}`, () => {
      const draft = structuredClone(project)
      delete record(draft)[field]
      expect(parseProject(JSON.stringify(draft))).toMatchObject(schemaError)
    })
    test(`rejects an object in ${key}`, () => {
      const draft = structuredClone(project)
      record(draft)[field] = {}
      expect(parseProject(JSON.stringify(draft))).toMatchObject(schemaError)
    })
  }
}

test.each([
  "",
  "2026-12-20",
  "2026-02-29T00:00:00Z",
  "2026-01-01T12:00:00",
  "2026-12-20T25:00:00Z",
])("rejects invalid timestamps %j", (value) => {
  for (const field of ["createdAt", "updatedAt"])
    expect(
      parseProject(JSON.stringify({ ...project, [field]: value })),
    ).toMatchObject(schemaError)
})

test.each([
  {
    key: "states",
    limit: 500,
    item: (i: number) => ({ ...state, id: "q" + i }),
  },
  {
    key: "transitions",
    limit: 5000,
    item: (i: number) => ({ ...edge, id: "t" + i }),
  },
  { key: "alphabet", limit: 256, item: (i: number) => String(i) },
])(
  "$key accepts $limit entries and refuses one more",
  ({ key, limit, item }) => {
    const entries = Array.from({ length: limit }, (_, i) => item(i))
    expect(parseMachine({ [key]: entries }).ok).toBe(true)
    expect(parseMachine({ [key]: [...entries, item(limit)] })).toMatchObject(
      schemaError,
    )
  },
)

test.each([
  { key: "id", limit: 256, patch: (id: string) => ({ id }) },
  { key: "name", limit: 1024, patch: (name: string) => ({ name }) },
  {
    key: "state label",
    limit: 1024,
    patch: (label: string) => ({
      states: [{ ...state, label }, endsInOne.states[1]],
    }),
  },
  {
    key: "alphabet entry",
    limit: 256,
    patch: (symbol: string) => ({ alphabet: [symbol] }),
  },
  {
    key: "transition symbol",
    limit: 256,
    patch: (symbol: string) => ({ transitions: [{ ...edge, symbol }] }),
  },
  {
    key: "transition id",
    limit: 256,
    patch: (id: string) => ({ transitions: [{ ...edge, id }] }),
  },
])("$key permits $limit characters", ({ limit, patch }) => {
  expect(parseMachine(patch("ক".repeat(limit))).ok).toBe(true)
  expect(parseMachine(patch("ক".repeat(limit + 1)))).toMatchObject(schemaError)
})

test.each([
  { reason: "duplicate state", states: [...endsInOne.states, state] },
  { reason: "duplicate edge", transitions: [edge, edge] },
  { reason: "missing source", transitions: [{ ...edge, from: "missing" }] },
  { reason: "missing target", transitions: [{ ...edge, to: "missing" }] },
  { reason: "missing start", initialStateId: "missing" },
])(
  "rejects $reason even in a compressed snapshot",
  async ({ reason, ...changes }) => {
    expect(parseMachine(changes), reason).toEqual({
      ok: false,
      code: "references",
    })
    const payload = await encodeSnapshot({ ...endsInOne, ...changes })
    expect(await decodeSnapshot(payload)).toBeNull()
  },
)

test("byte limit includes multibyte data and trailing whitespace", () => {
  const json = JSON.stringify({
    ...project,
    machine: { ...endsInOne, name: "বাংলা" },
  })
  const exact = json + " ".repeat(5_000_000 - Buffer.byteLength(json))
  expect(parseProject(exact).ok).toBe(true)
  expect(parseProject(exact + " ")).toEqual({ ok: false, code: "size" })
  expect(parseProject(" ".repeat(5_000_001))).toEqual({
    ok: false,
    code: "size",
  })
})

test.each(library)(
  "share link for $slug is URL safe and interoperable with raw deflate",
  async ({ machine }) => {
    const payload = await encodeSnapshot(machine)
    expect(payload).toMatch(/^[A-Za-z0-9_-]+$/)
    expect(
      JSON.parse(inflateRawSync(Buffer.from(payload, "base64url")).toString()),
    ).toEqual(machine)
    expect(await decodeSnapshot(payload)).toEqual(machine)
  },
)

test.each([
  ["empty", ""],
  ["invalid character", "!"],
  ["bad length", "a"],
  ["broken stream", "AAAA"],
  ["oversize", "A".repeat(200_001)],
])("rejects %s share payload", async (_, payload) => {
  expect(await decodeSnapshot(payload)).toBeNull()
})

test.each(["{", "null", "[]", JSON.stringify(project)])(
  "rejects compressed non-machine JSON %#",
  async (text) => {
    expect(
      await decodeSnapshot(deflateRawSync(text).toString("base64url")),
    ).toBeNull()
  },
)

test("limits inflated bytes even when the trimmed JSON would be valid", async () => {
  const text = JSON.stringify(endsInOne).padEnd(5_000_001)
  expect(
    await decodeSnapshot(deflateRawSync(text).toString("base64url")),
  ).toBeNull()
})
