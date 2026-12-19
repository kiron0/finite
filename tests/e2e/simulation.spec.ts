import { expect, test } from "@playwright/test"
import { openSection } from "./helpers"

test("run step-by-step simulation", async ({ page }) => {
  await page.goto("/en/simulator")
  await page.getByRole("button", { name: "Run", exact: true }).click()
  await expect(
    page.getByRole("button", { name: "Pause playback" }),
  ).toBeVisible()
  await page.getByRole("button", { name: "Start over" }).click()
  await expect(page.getByText("0/3")).toBeVisible()
  await page.getByRole("button", { name: "Next step" }).click()
  await expect(page.getByText("1/3")).toBeVisible()
  await page.getByRole("button", { name: "Show result" }).click()
  await expect(page.getByText("3/3")).toBeVisible()
  await expect(
    page.getByRole("status").filter({ hasText: /^Accepted$/ }),
  ).toBeVisible()
})

test("perform batch testing", async ({ page }) => {
  await page.goto("/en/simulator")
  await openSection(page, "Batch test")
  await page.getByRole("button", { name: "Run batch" }).click()
  const rows = page.getByRole("table", { name: "Batch test" }).getByRole("row")
  await expect(rows).toHaveCount(4)
  await expect(rows.nth(1)).toContainText("Accepted")
  await expect(rows.nth(2)).toContainText("Rejected")
})

test("save and reload a project", async ({ page }) => {
  await page.goto("/en/simulator")
  await expect(page.getByText("Saved", { exact: true })).toBeVisible()
  await page
    .getByRole("textbox", { name: "Project name" })
    .fill("Saved machine")
  await page.waitForTimeout(1200)
  await expect(page.getByText("Saved", { exact: true })).toBeVisible()
  await page.goto("/en/projects")
  await expect(
    page.getByRole("button", { name: "Saved machine" }),
  ).toBeVisible()
  await page.reload()
  await expect(
    page.getByRole("button", { name: "Saved machine" }),
  ).toBeVisible()
  await page.getByRole("button", { name: "Open", exact: true }).first().click()
  await expect(page.getByRole("textbox", { name: "Project name" })).toHaveValue(
    "Saved machine",
  )
})

test("switch between English and Bangla, keeping the machine", async ({
  page,
}) => {
  await page.goto("/en/simulator")
  await page
    .getByRole("textbox", { name: "Project name" })
    .fill("Language test")
  await page.getByRole("button", { name: "Edit", exact: true }).click()
  await page.getByRole("link", { name: "Switch to Bangla" }).click()
  await page.waitForURL("**/bn/simulator")
  await expect(
    page.getByRole("heading", { name: "মেশিন সম্পাদনা" }),
  ).toBeVisible()
  await expect(page.getByRole("textbox", { name: "প্রকল্পের নাম" })).toHaveValue(
    "Language test",
  )
})

test("switch themes", async ({ page }) => {
  await page.goto("/en")
  const before = await page.locator("html").getAttribute("class")
  await page.getByRole("button", { name: "Switch theme" }).click()
  await expect(page.locator("html")).not.toHaveAttribute("class", before ?? "")
})

test("use the mobile editor @mobile", async ({ page }) => {
  test.skip(test.info().project.name !== "mobile")
  await page.goto("/en/simulator")
  await page.getByRole("button", { name: "Edit", exact: true }).click()
  const field = page.getByRole("textbox", { name: "New state name" })
  await field.fill("m1")
  await field.press("Enter")
  await expect(
    page.getByRole("textbox", { name: "Rename state m1" }),
  ).toBeVisible()
})
