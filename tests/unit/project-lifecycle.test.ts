import "fake-indexeddb/auto"
import * as db from "@/lib/db"
import { afterEach, expect, test, vi } from "vitest"
import { endsInOne } from "../fixtures/machines"

afterEach(async () => {
  vi.useRealTimers()
  await db.deleteAllProjects()
})

test("upserts a missing project with the requested id and default metadata", async () => {
  const created = await db.saveProject("new", endsInOne, null)
  expect(created).toEqual({
    id: "new",
    machine: endsInOne,
    name: endsInOne.name,
    favorite: false,
    schemaVersion: 1,
    createdAt: created.updatedAt,
    updatedAt: created.updatedAt,
    openedAt: created.updatedAt,
  })
  expect(await db.getProject("new")).toEqual(created)
})

test("operations on absent records never create placeholder projects", async () => {
  expect(await db.getProject("missing")).toBeNull()
  expect(await db.duplicateProject("missing", "copy")).toBeNull()
  expect(await db.updateProject("missing", { name: "ignored" })).toBeNull()
  await db.deleteProject("missing")
  expect(await db.listProjects()).toEqual([])
})

test("sorts projects by last opening and filters invalid machine records", async () => {
  const a = await db.createProject(endsInOne, "A")
  const b = await db.createProject(endsInOne, "B")
  await db.createProject({ ...endsInOne, id: "" }, "Broken")
  await db.updateProject(b.id, { openedAt: "2026-01-01T00:00:00Z" })
  await db.updateProject(a.id, { openedAt: "2026-01-02T00:00:00Z" })
  expect((await db.listProjects()).map((p) => p.name)).toEqual(["A", "B"])
  await db.updateProject(b.id, { openedAt: "2026-01-03T00:00:00Z" })
  expect((await db.listProjects()).map((p) => p.name)).toEqual(["B", "A"])
})

test("renaming synchronizes both names and duplicating creates independent records", async () => {
  const original = await db.createProject(endsInOne)
  const renamed = await db.updateProject(original.id, {
    name: "নতুন",
    favorite: true,
  })
  expect(renamed).toMatchObject({
    name: "নতুন",
    machine: { name: "নতুন" },
    favorite: true,
  })
  const copy = await db.duplicateProject(original.id, "copy")
  expect(copy).toMatchObject({
    name: "নতুন copy",
    machine: { name: "নতুন copy" },
    favorite: false,
  })
  expect(copy!.id).not.toBe(original.id)
  expect(copy!.machine.id).not.toBe(original.machine.id)
  await db.deleteProject(copy!.id)
  expect(await db.getProject(original.id)).toEqual(renamed)
})

test("concurrent saves with one revision commit once, then allow explicit conflict resolution", async () => {
  vi.useFakeTimers({ toFake: ["Date"] })
  vi.setSystemTime(new Date("2026-01-01T00:00:00Z"))
  const original = await db.createProject(endsInOne)
  await db.updateProject(original.id, { favorite: true })
  vi.setSystemTime(new Date("2026-01-01T00:00:01Z"))
  const writes = await Promise.allSettled(
    ["first", "second"].map((name) =>
      db.saveProject(original.id, { ...endsInOne, name }, original.updatedAt),
    ),
  )
  const saved = await db.getProject(original.id)
  expect(writes.filter((w) => w.status === "fulfilled")).toHaveLength(1)
  const failed = writes.find((w) => w.status === "rejected")
  expect(failed?.reason).toBeInstanceOf(db.ConflictError)
  expect(failed?.reason.current).toEqual(saved)
  const resolved = await db.saveProject(
    original.id,
    { ...endsInOne, name: "merged" },
    null,
  )
  expect(resolved).toMatchObject({
    favorite: true,
    name: "merged",
    createdAt: original.createdAt,
    openedAt: original.openedAt,
  })
  expect(await db.getProject(original.id)).toEqual(resolved)
})
