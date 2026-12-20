import { deflateRawSync } from "node:zlib"
import { expect, test } from "@playwright/test"
import { emptyOrOnes } from "../../src/data/examples/epsilon-nfa"

const machine = { ...emptyOrOnes, name: "Shared ε machine" }
const snapshot = deflateRawSync(JSON.stringify(machine)).toString("base64url")
const timestamp = "2026-01-01T00:00:00Z"
const project = {
  schemaVersion: 1,
  createdAt: timestamp,
  updatedAt: timestamp,
  machine,
}

for (const [reason, content, message] of [
  ["syntax", "{", "This file could not be read as JSON."],
  [
    "schema",
    JSON.stringify({ ...project, schemaVersion: 2 }),
    "This is not a supported Finite project file.",
  ],
  [
    "references",
    JSON.stringify({
      ...project,
      machine: { ...machine, initialStateId: "missing" },
    }),
    "The file contains duplicate IDs or missing state references.",
  ],
  ["size", " ".repeat(5_000_001), "Choose a JSON file smaller than 5 MB."],
]) {
  test(`import preserves work and allows retry after a ${reason} error`, async ({
    page,
  }) => {
    await page.goto("/en/simulator")
    const name = page.getByRole("textbox", { name: "Project name" })
    await name.fill("Unsaved changes")
    await page.getByRole("button", { name: "Machine", exact: true }).click()
    const upload = (text: string) =>
      page.locator('input[type="file"]').setInputFiles({
        name: "machine.json",
        mimeType: "application/json",
        buffer: Buffer.from(text),
      })
    await upload(content)
    await expect(page.getByText(message)).toBeVisible()
    const open = page.getByRole("button", { name: "Open machine" })
    await expect(open).toHaveCount(0)
    await expect(name).toHaveValue("Unsaved changes")
    await upload(JSON.stringify(project))
    await expect(open).toBeVisible()
    await expect(page.getByText(message)).toHaveCount(0)
    await page.getByRole("button", { name: "Cancel", exact: true }).click()
    await expect(open).toHaveCount(0)
    await expect(name).toHaveValue("Unsaved changes")
  })
}

test("invalid shared links are cleared and leave a runnable machine @mobile", async ({
  page,
}) => {
  await page.goto("/en/simulator#m=bad-link")
  await expect(
    page.getByText("The shared link is not a valid machine."),
  ).toBeVisible()
  await expect(page).toHaveURL(/\/en\/simulator$/)
  await expect(page.getByRole("alertdialog")).toHaveCount(0)
  await expect(
    page.getByRole("status").filter({ hasText: /^Accepted$/ }),
  ).toBeVisible()
})

for (const action of ["Cancel", "Open machine"]) {
  test(`shared machine requires confirmation and respects ${action}`, async ({
    page,
  }) => {
    await page.goto(`/en/simulator#m=${snapshot}`)
    const dialog = page.getByRole("alertdialog")
    await expect(dialog).toContainText(machine.name)
    await expect(page).toHaveURL(/\/en\/simulator$/)
    const name = page.getByRole("textbox", {
      name: "Project name",
      includeHidden: true,
    })
    await expect(name).not.toHaveValue(machine.name)
    await dialog.getByRole("button", { name: action }).click()
    await expect(dialog).toHaveCount(0)
    if (action === "Open machine") {
      await expect(name).toHaveValue(machine.name)
      await page.getByRole("textbox", { name: "Input string" }).fill("111")
      await expect(
        page.getByRole("status").filter({ hasText: /^Accepted$/ }),
      ).toBeVisible()
    } else await expect(name).not.toHaveValue(machine.name)
    await page.reload()
    await expect(name).toBeVisible()
    await expect(dialog).toHaveCount(0)
  })
}

test("the converter still runs when workers are unavailable", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "Worker", { value: undefined })
  })
  await page.goto("/en/converter")
  await page.getByRole("button", { name: "Run", exact: true }).click()
  await expect(page.getByText("DFA · 3 states · 6 transitions")).toBeVisible()
})

test("a blocked worker constructor falls back on every conversion", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "Worker", {
      value: class {
        constructor() {
          throw new DOMException("Worker disabled", "SecurityError")
        }
      },
    })
  })
  await page.goto("/en/converter")
  await page.getByRole("button", { name: "Run", exact: true }).click()
  await expect(page.getByText("DFA · 3 states · 6 transitions")).toBeVisible()
  await page.getByRole("combobox", { name: "Operation" }).click()
  await page.getByRole("option", { name: "Kleene star" }).click()
  await page.getByRole("button", { name: "Run", exact: true }).click()
  await expect(page.getByText(/ε-NFA · 4 states/)).toBeVisible()
})

test("storage quota errors leave editing and playback usable @mobile", async ({
  page,
}) => {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException("Storage full", "QuotaExceededError")
    }
  })
  await page.goto("/en/examples/ends-in-1")
  await page.getByRole("button", { name: "Open in simulator" }).click()
  await page.getByRole("textbox", { name: "Input string" }).fill("000")
  await expect(
    page.getByRole("status").filter({ hasText: /^Rejected$/ }),
  ).toBeVisible()
  expect(errors).toEqual([])
})

test("simulation remains usable without IndexedDB @mobile", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "indexedDB", { value: undefined })
  })
  await page.goto("/en/simulator")
  await expect(
    page.getByText("Storage unavailable", { exact: true }),
  ).toBeVisible()
  const input = page.getByRole("textbox", { name: "Input string" })
  await input.fill("100")
  await expect(
    page.getByRole("status").filter({ hasText: /^Rejected$/ }),
  ).toBeVisible()
  await input.fill("101")
  await expect(
    page.getByRole("status").filter({ hasText: /^Accepted$/ }),
  ).toBeVisible()
})
