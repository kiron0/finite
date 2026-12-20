import { expect, test } from "@playwright/test"

test.use({ javaScriptEnabled: false, userAgent: "Twitterbot/1.0" })
for (const locale of ["en", "bn"]) {
  for (const [type, label] of [
    ["dfa", "DFA"],
    ["nfa", "NFA"],
    ["epsilon-nfa", "ε-NFA"],
  ]) {
    test(`${locale} ${type} has a localized title and matching alternate links`, async ({
      page,
    }) => {
      const path = "/simulator/" + type
      const result = await page.goto("/" + locale + path)
      expect(result?.status()).toBe(200)
      await expect(page.locator("html")).toHaveAttribute("lang", locale)
      await expect(page).toHaveTitle(
        label +
          (locale === "en" ? " Simulator · Finite" : " সিমুলেটর · ফাইনাইট"),
      )
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        "href",
        new RegExp("/" + locale + path + "$"),
      )
      for (const language of ["en", "bn", "x-default"]) {
        const prefix = language === "bn" ? "bn" : "en"
        await expect(
          page.locator(`link[hreflang="${language}"]`),
        ).toHaveAttribute("href", new RegExp("/" + prefix + path + "$"))
      }
    })
  }
  test(`${locale} rejects unknown simulator types`, async ({ page }) => {
    const result = await page.goto("/" + locale + "/simulator/unknown")
    expect(result?.status()).toBe(404)
  })
}
