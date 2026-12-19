import { expect, test } from "vitest"
import { listProjects } from "../../src/lib/db"

test("reports storage as unavailable instead of crashing", async () => {
  await expect(listProjects()).rejects.toThrow("storage-unavailable")
})
