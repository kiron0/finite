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
  await page.getByRole("combobox", { name: "All problems" }).click()
  await page.getByRole("option", { name: /^Even number of 0s/ }).click()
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
  await expect(edit).toBeInViewport({ ratio: 1 })
  await expect(edit.locator('[data-icon="pencil"]')).toBeVisible()
  await expect(menu).toBeInViewport({ ratio: 1 })
  const views = await page
    .locator('header [data-slot="toggle-group"]')
    .boundingBox()
  const action = await edit.boundingBox()
  expect(action!.height).toBe(44)
  expect(views!.height).toBe(action!.height)
  expect(action!.y).toBe(views!.y)
  expect(action!.x).toBeGreaterThan(views!.x + views!.width)
  expect(action!.y).toBeGreaterThan((await menu.boundingBox())!.y)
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
    [320, 568],
    [390, 844],
    [768, 1024],
    [844, 390],
    [568, 320],
    [480, 320],
  ]) {
    await page.setViewportSize({ width, height })
    await expect(pane).toBeVisible()
    const header = await page.locator(".workspace header").boundingBox()
    const canvas = await pane.boundingBox()
    const bottom = await controls.boundingBox()
    expect(canvas!.y).toBeCloseTo(header!.height, 0)
    expect(canvas!.height).toBeGreaterThan(height * 0.3)
    if (width < 480) expect(header!.height).toBe(113)
    else if (width < 640) expect(header!.height).toBe(61)
    expect(canvas!.y + canvas!.height).toBeCloseTo(bottom!.y, 0)
    expect(bottom!.y + bottom!.height).toBeCloseTo(height, 0)
    await expect(analysis).toBeInViewport({ ratio: 1 })
    await expect(previous).toBeInViewport({ ratio: 1 })
    expect(
      await controls.evaluate(
        (el) =>
          el.scrollHeight <= el.clientHeight &&
          el.scrollWidth <= el.clientWidth,
      ),
    ).toBe(true)
    expect(
      await page.evaluate(() => document.documentElement.scrollHeight),
    ).toBe(height)
  }
})

test("long paths keep states clear of the view controls in both orientations @mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto("/en/simulator")
  await page.getByRole("textbox", { name: "Input string" }).fill("1010101010")
  const tools = page.locator('.workspace-art [data-slot="toggle-group"]')
  const states = page.locator("[data-state-id]")
  for (const [width, height] of [
    [320, 568],
    [480, 320],
    [640, 360],
  ]) {
    await page.setViewportSize({ width, height })
    await expect(tools).toBeInViewport({ ratio: 1 })
    await expect(states).toHaveCount(width < 520 ? 4 : 6)
    const box = (await tools.boundingBox())!
    await expect
      .poll(() =>
        states.evaluateAll((nodes) =>
          Math.min(...nodes.map((node) => node.getBoundingClientRect().top)),
        ),
      )
      .toBeGreaterThanOrEqual(box.y + box.height)
    await expect(
      page.getByRole("button", { name: "Analysis", exact: true }),
    ).toBeInViewport({ ratio: 1 })
  }
  await page.getByRole("button", { name: "Full path", exact: true }).click()
  await expect(states).toHaveCount(11)
})

test("phone speed selector fits the longest speed beside playback @mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await page.goto("/en/simulator")
  const speed = page.getByRole("combobox", { name: "Playback speed" })
  await speed.click()
  await page.getByRole("option", { name: "0.25×" }).click()
  const value = speed.locator('[data-slot="select-value"]')
  await expect(value).toHaveText("0.25×")
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 640 })
    await expect(speed).toBeInViewport({ ratio: 1 })
    expect(await value.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
      true,
    )
    const previous = await page
      .getByRole("button", { name: "Previous step" })
      .boundingBox()
    expect((await speed.boundingBox())!.y).toBeCloseTo(previous!.y, 0)
  }
})

test("phone drawers keep the diagram and playback in place @mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 740 })
  await page.goto("/en/simulator")
  const controls = page.locator(".workspace-controls")
  const canvas = page.locator("[data-canvas-pane]")
  const edit = page.getByRole("button", { name: "Edit", exact: true })
  const analysis = page.getByRole("button", { name: "Analysis", exact: true })
  await page.getByRole("button", { name: "Previous step" }).click()
  await expect(page.getByText("2/3", { exact: true })).toBeVisible()
  const start = await controls.boundingBox()
  const diagram = await canvas.boundingBox()
  await edit.click()
  const editor = page.getByRole("dialog", { name: "Edit machine" })
  await expect(editor).toBeInViewport({ ratio: 1 })
  await editor.getByRole("combobox").first().click()
  await expect(page.getByRole("listbox")).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(page.getByRole("listbox")).toBeHidden()
  const exportButton = editor.getByRole("button", { name: "Export JSON" })
  await exportButton.scrollIntoViewIfNeeded()
  await expect(exportButton).toBeInViewport()
  expect(await controls.boundingBox()).toEqual(start)
  expect(await canvas.boundingBox()).toEqual(diagram)
  await expect(editor.locator("button[aria-label='Close editor']")).toHaveCount(
    0,
  )
  await page.keyboard.press("Escape")
  await expect(edit).toBeFocused()

  await analysis.click()
  const drawer = page.getByRole("dialog", { name: "Analysis" })
  const sections = drawer.locator('[data-slot="collapsible-trigger"]')
  await expect(sections).toHaveCount(6)
  await expect(
    drawer.locator('[data-slot="collapsible-trigger"][aria-expanded="false"]'),
  ).toHaveCount(0)
  const table = drawer.getByRole("button", { name: "Transition table" })
  await table.click()
  await expect(table).toHaveAttribute("aria-expanded", "false")
  await table.click()
  const cell = page.getByRole("button", { name: /^From q₀ on 0:/ })
  await cell.click()
  await expect(page.getByRole("radio").first()).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(cell).toBeFocused()
  await expect(drawer).toBeVisible()
  expect(await controls.boundingBox()).toEqual(start)
  await page.keyboard.press("Escape")
  await expect(analysis).toBeFocused()
  await expect(page.getByText("2/3", { exact: true })).toBeVisible()

  await analysis.click()
  await expect(cell).toBeInViewport()
  await page.mouse.click(12, 20)
  await expect(drawer).toBeHidden()
  await page.setViewportSize({ width: 768, height: 1024 })
  await expect(analysis).not.toHaveAttribute("aria-haspopup", "dialog")
  await analysis.click()
  await expect(page.getByRole("dialog")).toBeHidden()
  await expect(canvas).toBeInViewport()
  await expect(cell).toBeInViewport()
  expect(await page.evaluate(() => window.scrollY)).toBe(0)
})

test("swipe down from the drawer handle to dismiss @mobile", async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile)
  await page.goto("/en/simulator")
  const edit = page.getByRole("button", { name: "Edit", exact: true })
  await edit.tap()
  const drawer = page.getByRole("dialog", { name: "Edit machine" })
  await expect(drawer).toBeInViewport({ ratio: 1 })
  const box = (await drawer.boundingBox())!
  const session = await page.context().newCDPSession(page)
  const point = (fraction: number) => ({
    x: box.width / 2,
    y: box.y + 10 + box.height * fraction,
  })
  await session.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [point(0)],
  })
  for (let i = 1; i <= 8; i++) {
    await session.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [point(i / 10)],
    })
  }
  await session.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  })
  await expect(drawer).toBeHidden()
  await expect(edit).toBeFocused()
})
