import { expect, test } from "@playwright/test"
import { addState, newProject, openSection, setCell } from "./helpers"

test("create a DFA from scratch", async ({ page }) => {
  await newProject(page)
  await addState(page, "q0")
  await addState(page, "q1")
  await page.getByRole("checkbox", { name: "Accepting state q1" }).click()
  await openSection(page, "Transition table")
  await setCell(page, "q0", "0", "q0")
  await setCell(page, "q0", "1", "q1")
  await setCell(page, "q1", "0", "q0")
  await setCell(page, "q1", "1", "q1")
  await page.getByRole("textbox", { name: "Input string" }).fill("101")
  await expect(
    page.getByRole("status").filter({ hasText: /^Accepted$/ }),
  ).toBeVisible()
  await page.getByRole("textbox", { name: "Input string" }).fill("10")
  await expect(
    page.getByRole("status").filter({ hasText: /^Rejected$/ }),
  ).toBeVisible()
})

test("create an NFA from scratch with multiple destinations", async ({
  page,
}) => {
  await newProject(page)
  await page.getByRole("combobox", { name: "Machine type" }).click()
  await page.getByRole("option", { name: "NFA", exact: true }).click()
  await addState(page, "p")
  await addState(page, "r")
  await page.getByRole("checkbox", { name: "Accepting state r" }).click()
  await openSection(page, "Transition table")
  await page.getByRole("button", { name: /^From p on 1:/ }).click()
  await page.getByRole("dialog").getByText("p", { exact: true }).click()
  await page.getByRole("dialog").getByText("r", { exact: true }).click()
  await page.keyboard.press("Escape")
  await expect(
    page.getByRole("button", { name: /^From p on 1: \{p, r\}/ }),
  ).toBeVisible()
  await page.getByRole("textbox", { name: "Input string" }).fill("11")
  await expect(
    page.getByRole("status").filter({ hasText: /^Accepted$/ }),
  ).toBeVisible()
})

test("add and remove transitions", async ({ page }) => {
  await page.goto("/en/simulator")
  await openSection(page, "Transition table")
  await expect(
    page.getByRole("button", { name: /^From q₀ on 0: q₀/ }),
  ).toBeVisible()
  await page.getByRole("button", { name: /^From q₀ on 0:/ }).click()
  await page.getByRole("dialog").getByText("∅", { exact: true }).click()
  await page.keyboard.press("Escape")
  await expect(
    page.getByRole("button", { name: /^From q₀ on 0: ∅/ }),
  ).toBeVisible()
  await page.getByRole("button", { name: "Undo", exact: true }).click()
  await expect(
    page.getByRole("button", { name: /^From q₀ on 0: q₀/ }),
  ).toBeVisible()
})

test("fix a DFA conflict", async ({ page }) => {
  await page.goto("/en/simulator")
  await page.getByRole("button", { name: "Machine", exact: true }).click()
  await openSection(page, "Transition table")
  await page.getByRole("combobox", { name: "Machine type" }).click()
  await page.getByRole("option", { name: "NFA", exact: true }).click()
  await page.getByRole("button", { name: /^From q₀ on 0:/ }).click()
  await page.getByRole("dialog").getByText("q₁", { exact: true }).click()
  await page.keyboard.press("Escape")
  await page.getByRole("combobox", { name: "Machine type" }).click()
  await page.getByRole("option", { name: "DFA", exact: true }).click()
  await expect(page.getByText("TR008")).toBeVisible()
  await page.getByRole("button", { name: /^From q₀ on 0:/ }).click()
  await page.getByRole("dialog").getByRole("radio").nth(1).check()
  await page.keyboard.press("Escape")
  await expect(page.getByText("TR008")).toHaveCount(0)
})

test("import and export JSON", async ({ page }, info) => {
  await page.goto("/en/simulator")
  await page.getByRole("button", { name: "Machine", exact: true }).click()
  const download = page.waitForEvent("download")
  await page.getByRole("button", { name: "Export JSON" }).click()
  const file = await download
  const path = info.outputPath("machine.json")
  await file.saveAs(path)
  await page.locator('input[type="file"]').setInputFiles(path)
  await expect(page.getByText(/Open .* with 2 states\?/)).toBeVisible()
  await page.getByRole("button", { name: "Open machine" }).click()
  await expect(page.getByText("Machine opened.")).toBeVisible()
})

test("keyboard workflow on the canvas", async ({ page }) => {
  await page.goto("/en/simulator")
  await page.getByRole("button", { name: "Machine", exact: true }).click()
  await page
    .locator("[data-canvas-pane]")
    .click({ position: { x: 40, y: 200 } })
  await page.keyboard.press("s")
  const rename = page.locator("[data-state-id] input")
  await expect(rename).toBeFocused()
  await rename.fill("kb")
  await rename.press("Enter")
  await expect(
    page.getByRole("textbox", { name: "Rename state kb" }),
  ).toBeVisible()
  await page.keyboard.press("a")
  await expect(
    page.getByRole("checkbox", { name: "Accepting state kb" }),
  ).toBeChecked()
  await page.keyboard.press("ControlOrMeta+z")
  await expect(
    page.getByRole("checkbox", { name: "Accepting state kb" }),
  ).not.toBeChecked()
  await page.keyboard.press("Shift+Slash")
  await expect(
    page.getByRole("dialog", { name: "Keyboard shortcuts" }),
  ).toBeVisible()
  await page.keyboard.press("Escape")
  await page.keyboard.press("ControlOrMeta+k")
  await expect(
    page.getByRole("dialog", { name: "Command palette" }),
  ).toBeVisible()
})
