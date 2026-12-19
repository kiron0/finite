import "fake-indexeddb/auto"
import { expect, test } from "vitest"
import * as db from "../../src/lib/db"
import { endsInOne } from "../fixtures/machines"

test("creates, saves, detects concurrent edits and deletes", async () => {
  const record = await db.createProject(endsInOne, "first")
  const saved = await db.saveProject(
    record.id,
    { ...endsInOne, name: "second" },
    record.updatedAt,
  )
  expect((await db.getProject(record.id))?.name).toBe("second")
  await new Promise((resolve) => setTimeout(resolve, 5))
  await db.saveProject(
    record.id,
    { ...endsInOne, name: "other tab" },
    saved.updatedAt,
  )
  await expect(
    db.saveProject(record.id, { ...endsInOne, name: "stale" }, saved.updatedAt),
  ).rejects.toBeInstanceOf(db.ConflictError)
  const copy = await db.duplicateProject(record.id, "copy")
  expect(copy?.name).toBe("other tab copy")
  await db.updateProject(record.id, { favorite: true })
  expect((await db.listProjects()).length).toBe(2)
  await db.deleteProject(record.id)
  expect((await db.listProjects()).map((entry) => entry.name)).toEqual([
    "other tab copy",
  ])
  await db.deleteAllProjects()
  expect(await db.listProjects()).toEqual([])
})
