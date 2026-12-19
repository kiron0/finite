import { expect, test } from "vitest"
import { parseProject } from "../../src/lib/automata/validation/schema"

const timestamp = "2026-12-19T00:00:00Z"
function draft() {
  return {
    schemaVersion: 1,
    createdAt: timestamp,
    updatedAt: timestamp,
    machine: {
      id: "project",
      name: "Draft",
      type: "dfa",
      alphabet: ["0"],
      states: [
        { id: "q0", label: "শুরু", position: { x: 0, y: 0 }, isAccepting: false },
      ],
      transitions: [],
      initialStateId: null,
    },
  }
}
test("structurally valid, mathematically incomplete machines remain drafts", () => {
  const result = parseProject(JSON.stringify(draft()))
  expect(result.ok && result.project.machine.initialStateId).toBeNull()
})
test("rejects unsupported versions, unexpected properties and missing references", () => {
  expect(
    parseProject(JSON.stringify({ ...draft(), schemaVersion: 2 })),
  ).toMatchObject({ ok: false, code: "schema" })
  expect(
    parseProject(JSON.stringify({ ...draft(), extra: "<script>" })),
  ).toMatchObject({ ok: false, code: "schema" })
  const project = draft()
  expect(
    parseProject(
      JSON.stringify({
        ...project,
        machine: { ...project.machine, initialStateId: "missing" },
      }),
    ),
  ).toMatchObject({ ok: false, code: "references" })
})
test("rejects invalid JSON and oversize input before loading", () => {
  expect(parseProject("{")).toMatchObject({ ok: false, code: "syntax" })
  expect(parseProject("অ".repeat(2_000_000))).toMatchObject({
    ok: false,
    code: "size",
  })
})
