import { expect, test } from "@playwright/test"

test("a lesson identifies the invalid symbol and clears the error on correction @mobile", async ({
  page,
}) => {
  await page.goto("/en/learn/introduction")
  const field = page.getByRole("article").getByRole("textbox")
  const feedback = page.getByRole("status")
  for (const [input, message] of [
    ["2", "2 at position 1 is not in the alphabet."],
    ["01x2", "x at position 3 is not in the alphabet."],
    ["ε", "Leave the input empty instead of typing ε."],
  ]) {
    await field.fill(input)
    await expect(feedback).toHaveText(message)
    await expect(field).toHaveAttribute("aria-invalid", "true")
    await expect(field).toHaveAccessibleDescription(message)
  }
  await field.fill("")
  await expect(feedback).toHaveText("Rejected")
  await expect(field).not.toHaveAttribute("aria-invalid", "true")
  await expect(field).toHaveAccessibleDescription("")
  await field.fill("01")
  await expect(feedback).toHaveText("Accepted")
})

test("lesson diagnostics use the Bangla alphabet message and grapheme position @mobile", async ({
  page,
}) => {
  await page.goto("/bn/learn/introduction")
  const field = page.getByRole("article").getByRole("textbox")
  await field.fill("1কি")
  await expect(field).toHaveAccessibleDescription(
    /ইনপুটের [২2] নম্বর প্রতীক কি বর্ণমালায় নেই।/,
  )
  await field.fill("101")
  await expect(page.getByRole("status")).toHaveText("গৃহীত")
})

for (const locale of ["en", "bn"]) {
  test(`${locale} example fits a narrow phone and previews a test case`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 680 })
    await page.goto(`/${locale}/examples/length-divisible-by-3`)
    const table = page.getByRole("table")
    await table.getByRole("button").first().click()
    await expect(table.getByRole("button").first()).toHaveAttribute(
      "aria-pressed",
      "true",
    )
    expect(
      await page
        .locator("main")
        .evaluate((el) => el.scrollWidth - el.clientWidth),
    ).toBe(0)
    expect(
      await table.evaluate(
        (el) => el.scrollWidth - el.parentElement!.clientWidth,
      ),
    ).toBeLessThanOrEqual(1)
  })
}

test("edited lesson input opens in the simulator @mobile", async ({ page }) => {
  await page.goto("/en/learn/dfa")
  const input = page.getByRole("article").getByRole("textbox")
  await input.fill("1".repeat(10001))
  await expect(page.getByRole("status")).toHaveText(
    "Simulation stopped at its work limit.",
  )
  await input.fill("01010")
  await page.getByRole("button", { name: "Open in simulator" }).click()
  await expect(page.getByRole("textbox", { name: "Input string" })).toHaveValue(
    "01010",
  )
})

test("choosing an example replaces old converter selections and preserves the editor", async ({
  page,
}) => {
  await page.goto("/en/simulator")
  const name = page.getByRole("textbox", { name: "Project name" })
  await name.fill("Workspace A")
  await expect(page.getByText("Saved", { exact: true })).toBeVisible()
  await page.goto("/en/converter")
  await page.getByRole("combobox", { name: "Operation" }).click()
  await page.getByRole("option", { name: "Complement", exact: true }).click()
  await page.getByRole("combobox", { name: "Machine" }).click()
  await page.getByRole("option", { name: /Contains the substring 101/ }).click()
  await page.locator("header").getByRole("link", { name: "Examples" }).click()
  await page
    .getByRole("link", { name: "NFA: strings ending in 01", exact: true })
    .click()
  await page.getByRole("button", { name: "Open in converter" }).click()
  await expect(page.getByRole("combobox", { name: "Operation" })).toHaveText(
    "NFA to DFA",
  )
  await expect(page.getByRole("combobox", { name: "Machine" })).toContainText(
    "NFA: strings ending in 01",
  )
  await page.goto("/en/simulator")
  await expect(name).toHaveValue("Workspace A")
})

test("renaming an active project persists through editing and switching projects", async ({
  page,
}) => {
  await page.goto("/en/simulator")
  const name = page.getByRole("textbox", { name: "Project name" })
  await name.fill("Original")
  await expect(page.getByText("Saved", { exact: true })).toBeVisible()
  await page.goto("/en/projects")
  await page.getByRole("button", { name: "Original" }).click()
  const rename = page.getByRole("textbox", { name: "Rename" })
  await rename.fill("Renamed")
  await rename.press("Enter")
  await expect(page.getByRole("button", { name: "Renamed" })).toBeVisible()
  await page
    .locator("header")
    .getByRole("link", { name: "Open simulator" })
    .click()
  await expect(name).toHaveValue("Renamed")
  await page.goto("/en/projects")
  await page.getByRole("button", { name: "New project" }).click()
  await expect(name).not.toHaveValue("Renamed")
  await page.keyboard.press("Control+z")
  await expect(name).not.toHaveValue("Renamed")
})

test("deleting the active project removes its session copy", async ({
  page,
}) => {
  await page.goto("/en/simulator")
  const name = page.getByRole("textbox", { name: "Project name" })
  await name.fill("Delete me")
  await expect(page.getByText("Saved", { exact: true })).toBeVisible()
  await page.goto("/en/projects")
  await page.getByRole("button", { name: "Delete", exact: true }).click()
  await page
    .getByRole("alertdialog")
    .getByRole("button", { name: "Delete", exact: true })
    .click()
  await expect(page.getByText(/No saved projects yet/)).toBeVisible()
  await page.goto("/en/simulator")
  await expect(page.getByText("Saved", { exact: true })).toBeVisible()
  await expect(name).not.toHaveValue("Delete me")
  await page.goto("/en/projects")
  await expect(page.getByRole("button", { name: "Delete me" })).toHaveCount(0)
})

for (const action of ["Keep my version", "Load the other version"]) {
  test(`two tabs resolve concurrent changes with ${action}`, async ({
    page,
    context,
  }) => {
    await page.goto("/en/simulator")
    const name = page.getByRole("textbox", { name: "Project name" })
    await name.fill("Original")
    const saved = page.getByText("Saved", { exact: true })
    await expect(saved).toBeVisible()
    const other = await context.newPage()
    await other.goto("/en/projects")
    await other.getByRole("button", { name: "Open", exact: true }).click()
    await expect(other.getByText("Saved", { exact: true })).toBeVisible()
    await other.getByRole("textbox", { name: "Project name" }).fill("Other")
    await expect(other.getByText("Saved", { exact: true })).toBeVisible()
    await name.fill("Mine")
    await page.getByRole("button", { name: action }).click()
    await expect(saved).toBeVisible()
    const expected = action.startsWith("Keep") ? "Mine" : "Other"
    await expect(name).toHaveValue(expected)
    await page.goto("/en/projects")
    await expect(
      page.getByRole("button", { name: expected, exact: true }),
    ).toBeVisible()
  })
}
