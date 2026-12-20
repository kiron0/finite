import { expect, test } from "@playwright/test"

test("homepage titles describe the simulator in both languages @mobile", async ({
  page,
}) => {
  for (const [locale, title] of [
    ["en", "Finite – Interactive Finite Automata Simulator (DFA, NFA & ε-NFA)"],
    ["bn", "ফাইনাইট – সসীম অটোমাটা সিমুলেটর (DFA, NFA ও ε-NFA)"],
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
    const image = locale === "bn" ? /\/og-bn\.png$/ : /\/og\.png(\?.*)?$/
    for (const selector of [
      'meta[property="og:image"]',
      'meta[name="twitter:image"]',
    ]) {
      await expect(page.locator(selector)).toHaveAttribute("content", image)
    }
  }
})

test("changing languages updates the tab title and URL", async ({ page }) => {
  await page.goto("/en")
  await page.getByRole("link", { name: "Switch to Bangla" }).click()
  await expect(page).toHaveURL(/\/bn$/)
  await expect(page).toHaveTitle(/^ফাইনাইট – /)
  await page.getByRole("link", { name: "ইংরেজিতে দেখুন" }).click()
  await expect(page).toHaveTitle(/^Finite – /)
})

test.describe("social previews", () => {
  test.use({ javaScriptEnabled: false, userAgent: "Twitterbot/1.0" })

  test("a shared Bengali simulator link has localized server metadata", async ({
    page,
  }) => {
    await page.goto("/bn/simulator#shared")
    await expect(page).toHaveTitle("সিমুলেটর · ফাইনাইট")
    await expect(
      page.locator('head meta[property="og:locale"]'),
    ).toHaveAttribute("content", "bn_BD")
    await expect(page.locator('head meta[property="og:url"]')).toHaveAttribute(
      "content",
      /\/bn\/simulator$/,
    )
    await expect(
      page.locator('head meta[property="og:title"]'),
    ).toHaveAttribute("content", "সিমুলেটর · ফাইনাইট")
    await expect(
      page.locator('head meta[property="og:image"]'),
    ).toHaveAttribute("content", /^https?:\/\/.+\/og-bn\.png$/)
  })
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
