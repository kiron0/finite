import { expect, test } from "@playwright/test"

test("homepage titles describe the simulator in both languages @mobile", async ({
  page,
}) => {
  for (const [locale, title] of [
    ["en", "Finit – Interactive Finite Automata Simulator (DFA, NFA & ε-NFA)"],
    ["bn", "Finit – ফাইনাইট অটোমাটা সিমুলেটর (DFA, NFA ও ε-NFA)"],
  ]) {
    await page.goto("/" + locale)
    await expect(page).toHaveTitle(title)
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      "content",
      title,
    )
    await expect(page.locator('meta[name="twitter:title"]')).toHaveAttribute(
      "content",
      title,
    )
  }
})

test("try an input, inspect the rule and check a prediction @mobile", async ({
  page,
}) => {
  await page.goto("/en")
  const input = page.getByRole("textbox", { name: "Binary input" })
  const verdict = page.getByRole("status")
  await expect(input).toHaveValue("101")
  await expect(verdict).toHaveText("Accepted")
  await page.getByRole("button", { name: "10", exact: true }).click()
  await expect(verdict).toHaveText("Rejected")
  await input.fill("2")
  await expect(input).toHaveAccessibleDescription("Use only 0 and 1")
  await input.fill("")
  await expect(verdict).toHaveText("Rejected")
  await input.fill("1")
  await page.getByRole("button", { name: "Replay" }).click()
  await expect(verdict).toHaveText("Step 0 of 1")
  await expect(verdict).toHaveText("Accepted")
  await input.fill("01")
  await page.getByRole("button", { name: "Previous step" }).click()
  await expect(verdict).toHaveText("Step 1 of 2")
  await page.getByRole("button", { name: "Next step" }).click()
  await expect(verdict).toHaveText("Accepted")
  await page.getByRole("button", { name: "How it works" }).click()
  await expect(
    page.getByRole("heading", { name: "How it works" }),
  ).toBeFocused()
  for (const name of ["1001", "Empty string"])
    await page.getByRole("checkbox", { name }).check()
  await page.getByRole("button", { name: "Check answers" }).click()
  await expect(page.getByText("4 of 4 correct")).toBeVisible()
  await page.getByRole("button", { name: "Try again" }).click()
  await expect(page.getByRole("checkbox", { checked: true })).toHaveCount(0)
})
