import { expect, test } from "@playwright/test"

test("convert an NFA to a DFA", async ({ page }) => {
  await page.goto("/en/examples/nfa-ends-in-01")
  await page.getByRole("button", { name: "Open in converter" }).click()
  await page.waitForURL("**/en/converter")
  await page.getByRole("button", { name: "Run" }).click()
  await expect(
    page.getByRole("heading", { name: "Subset mapping" }),
  ).toBeVisible()
  await expect(page.getByText("DFA · 3 states · 6 transitions")).toBeVisible()
})

test("minimize a DFA", async ({ page }) => {
  await page.goto("/en/converter")
  await page.getByRole("combobox", { name: "Operation" }).click()
  await page.getByRole("option", { name: "Minimize DFA" }).click()
  await page.getByRole("combobox", { name: "Machine" }).click()
  await page.getByRole("option", { name: /Contains the substring 101/ }).click()
  await page.getByRole("button", { name: "Run" }).click()
  await expect(page.getByText("4 states before, 4 after.")).toBeVisible()
  await expect(
    page.getByRole("heading", { name: "Old to new states" }),
  ).toBeVisible()
})

test("a fresh converter starts with a branching NFA", async ({ page }) => {
  await page.goto("/en/converter")
  await expect(page.getByRole("combobox", { name: "Machine" })).toContainText(
    "NFA: strings ending in 01",
  )
})

test("opening a DFA in the converter keeps the selection and offers minimization", async ({
  page,
}) => {
  await page.goto("/en/examples/ends-in-1")
  await page.getByRole("button", { name: "Open in converter" }).click()
  await expect(page.getByRole("combobox", { name: "Machine" })).toContainText(
    "Binary strings ending in 1",
  )
  await expect(page.getByRole("combobox", { name: "Operation" })).toContainText(
    "Minimize DFA",
  )
})
