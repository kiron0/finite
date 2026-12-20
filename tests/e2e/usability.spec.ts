import { expect, test } from "@playwright/test"

test("each simulator opens a runnable example @mobile", async ({ page }) => {
  for (const type of ["dfa", "nfa", "epsilon-nfa"]) {
    await page.goto("/en/simulator/" + type)
    await expect(
      page.getByRole("textbox", { name: "Input string" }),
    ).toHaveValue(type === "epsilon-nfa" ? "111" : "101")
    await expect(
      page.getByRole("button", { name: "Run", exact: true }),
    ).toBeEnabled()
    await expect(
      page.getByRole("status").filter({ hasText: /^Accepted$/ }),
    ).toHaveCount(1)
  }
})

test("analysis and editing keep the playback step", async ({ page }) => {
  await page.goto("/en/simulator")
  const analysis = page.getByRole("button", { name: "Analysis", exact: true })
  await expect(analysis).toHaveAttribute("aria-expanded", "false")
  await expect(page.getByRole("heading", { name: "Edit machine" })).toBeHidden()
  await page.getByRole("button", { name: "Previous step" }).click()
  await analysis.click()
  await expect(
    page.getByRole("button", { name: "Transition table" }),
  ).toBeVisible()
  await page.getByRole("button", { name: "Machine", exact: true }).click()
  await expect(
    page.getByRole("heading", { name: "Edit machine" }),
  ).toBeVisible()
  await expect(page.getByText("2/3", { exact: true })).toBeVisible()
  await page.reload()
  await expect(analysis).toHaveAttribute("aria-expanded", "true")
})

test("examples keep keyboard focus visible and defer offscreen diagrams", async ({
  page,
}) => {
  await page.goto("/en/examples")
  const cards = page.locator("main li").filter({ has: page.locator("h2 a") })
  await expect(cards.first().locator("[data-canvas-pane]")).toBeVisible()
  await expect(cards.last().locator("[data-canvas-pane]")).toHaveCount(0)
  await page.getByRole("button", { name: "Bangla", exact: true }).focus()
  await page.keyboard.press("Tab")
  await expect(cards.first().getByRole("link")).toBeFocused()
  await expect(cards.first()).toHaveCSS("outline-style", "solid")
  await cards.last().scrollIntoViewIfNeeded()
  await expect(cards.last().locator("[data-canvas-pane]")).toBeVisible()
})

test("practice actions and lesson example come before long lists @mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 760 })
  await page.goto("/en/playground")
  await expect(
    page.getByRole("button", { name: "Build in simulator" }),
  ).toBeInViewport({ ratio: 1 })
  await expect(
    page.getByRole("button", { name: "Check current machine" }),
  ).toBeInViewport({ ratio: 1 })
  await page
    .getByRole("combobox", { name: "All problems" })
    .selectOption({ index: 1 })
  await expect(
    page.getByRole("heading", { name: "Even number of 0s" }),
  ).toBeVisible()
  await page.goto("/en/learn/dfa")
  await expect(page.getByRole("heading", { name: "Try it" })).toBeInViewport()
})

test("project management keeps deletion behind confirmation @mobile", async ({
  page,
}) => {
  await page.goto("/en/simulator")
  await expect(page.getByText("Saved", { exact: true })).toBeAttached()
  await page.goto("/en/projects")
  const manage = page.getByRole("button", { name: "Manage" })
  await expect(page.getByText("Delete all", { exact: true })).toBeHidden()
  await manage.click()
  await expect(
    page.getByRole("menuitem", { name: "Export backup" }),
  ).toBeVisible()
  await page.getByRole("menuitem", { name: "Delete all" }).click()
  await page
    .getByRole("alertdialog")
    .getByRole("button", { name: "Cancel" })
    .click()
  await expect(manage).toBeFocused()
  await expect(
    page.getByRole("button", { name: "Open", exact: true }),
  ).toBeVisible()
})

test("compact Bangla toolbar keeps editing and playback reachable @mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 760 })
  await page.goto("/bn/simulator")
  const edit = page.getByRole("button", { name: "সম্পাদনা", exact: true })
  const menu = page.getByRole("button", { name: "মেনু", exact: true })
  await expect(edit).toBeVisible()
  await expect(menu).toBeVisible()
  expect((await edit.boundingBox())?.y).toBe((await menu.boundingBox())?.y)
  await expect(
    page.getByRole("button", { name: "বিশ্লেষণ", exact: true }),
  ).toBeInViewport({ ratio: 1 })
  await menu.click()
  await expect(page.getByRole("menu")).toBeVisible()
})

test("diagram fills the space above pinned playback controls @mobile", async ({
  page,
}) => {
  await page.goto("/en/simulator")
  const controls = page.getByRole("region", { name: "Simulation controls" })
  const pane = page.locator("[data-canvas-pane]")
  const analysis = page.getByRole("button", { name: "Analysis", exact: true })
  const previous = page.getByRole("button", { name: "Previous step" })
  for (const [width, height] of [
    [390, 844],
    [768, 1024],
    [844, 390],
    [568, 320],
  ]) {
    await page.setViewportSize({ width, height })
    await expect(pane).toBeVisible()
    const header = await page.locator(".workspace header").boundingBox()
    const canvas = await pane.boundingBox()
    const bottom = await controls.boundingBox()
    expect(canvas!.y).toBeCloseTo(header!.height, 0)
    expect(canvas!.height).toBeGreaterThan(height * 0.3)
    expect(canvas!.y + canvas!.height).toBeCloseTo(bottom!.y, 0)
    expect(bottom!.y + bottom!.height).toBeCloseTo(height, 0)
    await expect(analysis).toBeInViewport({ ratio: 1 })
    await expect(previous).toBeInViewport({ ratio: 1 })
    expect(
      await page.evaluate(() => document.documentElement.scrollHeight),
    ).toBe(height)
  }
})

test("mobile panels and the transition table scroll independently of playback @mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 740 })
  await page.goto("/en/simulator")
  const controls = page.getByRole("region", { name: "Simulation controls" })
  const start = await controls.boundingBox()
  await page.getByRole("button", { name: "Previous step" }).click()
  await expect(page.getByText("2/3", { exact: true })).toBeVisible()
  await page.getByRole("button", { name: "Edit", exact: true }).click()
  await page
    .getByRole("button", { name: "Export JSON" })
    .scrollIntoViewIfNeeded()
  await expect(
    page.getByRole("button", { name: "Export JSON" }),
  ).toBeInViewport()
  expect(await controls.boundingBox()).toEqual(start)
  await page.getByRole("button", { name: "Analysis", exact: true }).click()
  await page.getByRole("button", { name: "Transition table" }).click()
  const cell = page.getByRole("button", { name: /^From q₀ on 0:/ })
  await cell.scrollIntoViewIfNeeded()
  await expect(cell).toBeInViewport()
  expect(await controls.boundingBox()).toEqual(start)
  await page.getByRole("button", { name: "Close analysis" }).click()
  await expect(page.locator("[data-canvas-pane]")).toBeVisible()
  await page.setViewportSize({ width: 768, height: 1024 })
  await page.getByRole("button", { name: "Analysis", exact: true }).click()
  await expect(page.locator("[data-canvas-pane]")).toBeInViewport()
  await expect(cell).toBeInViewport()
  expect(await page.evaluate(() => window.scrollY)).toBe(0)
})
