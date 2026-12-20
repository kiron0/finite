import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

for (const path of ["en", "bn"].flatMap((locale) =>
  [
    "",
    "/simulator",
    "/examples",
    "/examples/ends-in-01",
    "/learn",
    "/learn/dfa",
    "/converter",
    "/playground",
    "/projects",
    "/about",
  ].map((route) => `/${locale}${route}`),
)) {
  test(`no serious accessibility violations on ${path} @mobile`, async ({
    page,
  }) => {
    if (path.startsWith("/bn"))
      await page.addInitScript(() => localStorage.setItem("theme", "dark"))
    await page.goto(path)
    if (path.startsWith("/bn"))
      await expect(page.locator("html")).toHaveClass(/dark/)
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
