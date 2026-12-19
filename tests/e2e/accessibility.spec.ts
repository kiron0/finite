import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

for (const path of [
  "/en",
  "/bn",
  "/en/simulator",
  "/bn/simulator",
  "/en/examples",
  "/en/learn/dfa",
  "/en/converter",
  "/en/playground",
  "/en/projects",
  "/en/about",
  "/bn/about",
]) {
  test(`no serious accessibility violations on ${path}`, async ({ page }) => {
    await page.goto(path)
    await page.waitForLoadState("networkidle")
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze()
    const serious = results.violations.filter(
      (violation) =>
        violation.impact === "serious" || violation.impact === "critical",
    )
    expect(
      serious.map(
        (violation) =>
          `${violation.id}: ${violation.nodes
            .map((node) => node.target.join(" "))
            .slice(0, 3)
            .join(" | ")}`,
      ),
    ).toEqual([])
  })
}
