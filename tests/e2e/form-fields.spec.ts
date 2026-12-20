import { expect, test, type Page } from "@playwright/test"

async function checkFields(page: Page) {
  const issues = await page
    .locator("input,select,textarea")
    .evaluateAll((fields) => {
      const ids = new Set<string>()
      const problems = new Set<string>()
      for (const field of fields) {
        const id = field.id.trim()
        if (!id && !field.getAttribute("name")?.trim()) {
          problems.add(
            field.getAttribute("aria-label") || field.outerHTML.slice(0, 100),
          )
        }
        if (id && ids.has(id)) problems.add(`Duplicate field id ${id}`)
        if (id) ids.add(id)
      }
      return [...problems]
    })
  expect(issues).toEqual([])
}

test("Chrome sees field identifiers during page load and after hydration @mobile", async ({
  page,
}) => {
  const cdp = await page.context().newCDPSession(page)
  const reports = new Set<string>()
  cdp.on("Audits.issueAdded", ({ issue }) => {
    const type = issue.details.genericIssueDetails?.errorType
    if (type === "FormEmptyIdAndNameAttributesForInputError") reports.add(type)
  })
  await cdp.send("Audits.enable")
  for (const path of [
    "/en",
    "/en/projects",
    "/en/playground",
    "/en/learn/introduction",
    "/en/converter",
    "/en/simulator",
  ]) {
    await test.step(path, async () => {
      await page.goto(path)
      await page.waitForLoadState("networkidle")
      await checkFields(page)
      expect([...reports]).toEqual([])
    })
  }
})

test("simulator editor, table and command palette fields have identifiers @mobile", async ({
  page,
  isMobile,
}) => {
  await page.goto("/en/simulator")
  const edit = page.getByRole("button", { name: "Edit", exact: true })
  await edit.click()
  const symbol = page
    .getByRole("textbox", { name: "Symbol", exact: true })
    .first()
  await expect(symbol).toBeVisible()
  await expect(symbol).toHaveAttribute("name", "alphabet-symbol")
  await symbol.fill("x")
  await symbol.press("Enter")
  await expect(symbol).toHaveValue("")
  await checkFields(page)
  if (isMobile) await page.keyboard.press("Escape")
  await page.getByRole("button", { name: "Analysis", exact: true }).click()
  await expect(page.getByPlaceholder("Add symbol")).toBeVisible()
  await checkFields(page)
  if (isMobile) await page.keyboard.press("Escape")
  await page.keyboard.press("Control+k")
  await expect(page.getByRole("dialog").getByRole("combobox")).toBeVisible()
  await checkFields(page)
})
