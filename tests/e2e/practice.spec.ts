import { expect, test } from "@playwright/test"

test("practice survives reload and leaves other machines alone @mobile", async ({
  page,
}) => {
  await page.goto("/en/playground")
  await page.getByRole("button", { name: "Build in simulator" }).click()
  await expect(page).toHaveURL(/\/en\/simulator$/)
  const banner = page.getByText("Ends in 01:", { exact: true })
  await expect(banner).toBeVisible()
  await expect(page.getByRole("status").first()).not.toHaveText(
    "Fix the machine or input to see the path.",
  )
  await page.reload()
  await expect(banner).toBeVisible()
  await page.goto("/en/simulator/nfa")
  await expect(banner).toBeHidden()
})

test("Bangla lessons render set notation and preserve input symbols @mobile", async ({
  page,
}) => {
  await page.goto("/bn/learn/alphabets-and-strings")
  const lesson = page.getByRole("article")
  await expect(lesson).toContainText("Σ = {0, 1}")
  await expect(lesson).toContainText("Σ = {ক, খ}")
  await expect(lesson).not.toContainText("'{'")
  await page.goto("/bn/playground")
  await expect(page.getByText("এখন যে মেশিনটি খোলা আছে: শেষে 1")).toBeVisible()
})

test("language switch keeps page state and theme @mobile", async ({ page }) => {
  await page.goto("/en/playground")
  await page.getByRole("button", { name: "Switch theme" }).click()
  const list = page.getByRole("button", { name: /Contains 101/ })
  if (await list.isVisible()) await list.click()
  else {
    await page.getByRole("combobox", { name: "All problems" }).click()
    await page.getByRole("option", { name: /Contains 101/ }).click()
  }
  await page.getByRole("link", { name: "Switch to Bangla" }).click()
  await expect(page).toHaveURL(/\/bn\/playground$/)
  await expect(page.getByRole("heading", { level: 2 })).toHaveText(
    "কোথাও 101 আছে",
  )
  await expect(page.locator("html")).toHaveClass(/dark/)
})
