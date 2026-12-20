import { expect, test, type Locator, type Page } from "@playwright/test"

const portrait = { width: 768, height: 1024 }
const landscape = { width: 1024, height: 768 }
const compact = { width: 960, height: 600 }

test.use({
  viewport: portrait,
  hasTouch: true,
  isMobile: true,
  reducedMotion: "reduce",
})

function button(page: Page, name: string) {
  return page.getByRole("button", { name, exact: true })
}

async function touchTarget(control: Locator) {
  await expect(control).toBeInViewport({ ratio: 1 })
  const box = (await control.boundingBox())!
  expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(40)
}

async function fits(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    page.viewportSize()!.width,
  )
}

test("rotating out of the navigation sheet releases the page", async ({
  page,
}) => {
  await page.setViewportSize({ width: 640, height: 960 })
  await page.goto("/en")
  await button(page, "Menu").tap()
  await expect(page.getByRole("dialog")).toBeVisible()
  await page.setViewportSize(compact)
  await expect(page.getByRole("dialog")).toBeHidden()
  await touchTarget(
    page.locator("#example").getByRole("button", { name: "10", exact: true }),
  )
  await page.setViewportSize(portrait)
  const header = page.locator("header")
  for (const link of await header.locator("nav a").all())
    await touchTarget(link)
  await header.getByRole("link", { name: "Projects" }).tap()
  await expect(page).toHaveURL(/\/en\/projects$/)
  await fits(page)
})

test("rotation and playback keep a single usable simulator panel", async ({
  page,
}) => {
  await page.goto("/en/simulator")
  await button(page, "Previous step").tap()
  await button(page, "Edit").tap()
  const field = page
    .locator(".workspace-editor")
    .getByRole("textbox", { name: "Symbol", exact: true })
  await touchTarget(field)
  await field.fill("x")
  await page.setViewportSize(landscape)
  await expect(field).toHaveValue("x")
  await touchTarget(button(page, "Close editor"))
  await button(page, "Machine").tap()
  await expect(field).toBeVisible()
  await button(page, "Analysis").tap()
  await expect(field).toBeHidden()
  await expect(page.getByText("2/3", { exact: true })).toBeVisible()
  const analysis = page.locator(".workspace-analysis")
  await touchTarget(analysis.locator("ol button").first())
  const remove = analysis.getByRole("button", { name: "Remove symbol 0" })
  await remove.scrollIntoViewIfNeeded()
  await touchTarget(remove)
  await button(page, "Run").tap()
  await expect(analysis).toBeVisible()
  const slider = page.locator(".workspace-timeline [data-slot=slider]")
  const speed = page.getByRole("combobox", { name: "Playback speed" })
  await touchTarget(slider)
  await touchTarget(speed)
  expect((await slider.boundingBox())!.width).toBeGreaterThan(200)
  expect((await slider.boundingBox())!.y).toBeCloseTo(
    (await speed.boundingBox())!.y,
    0,
  )
  await page.setViewportSize(portrait)
  await touchTarget(button(page, "Close analysis"))
  await button(page, "Close analysis").tap()
  await expect(analysis).toBeHidden()
  await fits(page)
})

test("long editor and analysis content scrolls inside the panel only", async ({
  page,
}) => {
  await page.setViewportSize(compact)
  await page.goto("/en/simulator")
  await page.getByRole("textbox", { name: "Input string" }).fill("101010101010")
  await button(page, "Machine").tap()
  const controls = page.locator(".workspace-controls")
  const initial = await controls.boundingBox()
  for (const [panel, action] of [
    ["Edit", "Add transition"],
    ["Analysis", "Remove symbol 0"],
  ]) {
    await button(page, panel).tap()
    const target = button(page, action)
    await expect(target).toBeVisible()
    expect(
      await page.evaluate(() => document.documentElement.scrollHeight),
    ).toBe(compact.height)
    await target.scrollIntoViewIfNeeded()
    await expect(target).toBeInViewport({ ratio: 1 })
    expect(await controls.boundingBox()).toEqual(initial)
    expect(await page.evaluate(() => window.scrollY)).toBe(0)
  }
})

test("the legend leaves zoom controls clear with a narrow analysis pane", async ({
  page,
}) => {
  await page.setViewportSize({ width: 640, height: 960 })
  await page.goto("/en/simulator")
  await button(page, "Machine").tap()
  await button(page, "Analysis").tap()
  await expect(page.getByRole("toolbar")).toBeInViewport({ ratio: 1 })
  const zoom = button(page, "Zoom out")
  await touchTarget(zoom)
  const box = (await zoom.boundingBox())!
  const legend = await page.locator(".workspace-hint").last().boundingBox()
  if (legend) expect(legend.x).toBeGreaterThanOrEqual(box.x + box.width)
  await zoom.tap()
  await fits(page)
})

test("short landscape keeps the diagram above accessible playback controls", async ({
  page,
}) => {
  await page.setViewportSize(compact)
  await page.goto("/bn/simulator")
  const controls = page.locator(".workspace-controls")
  await touchTarget(controls.locator("[data-slot=slider]"))
  await expect(controls).toBeInViewport({ ratio: 1 })
  expect((await controls.boundingBox())!.height).toBeLessThan(
    compact.height / 3,
  )
  expect(
    await controls.evaluate((el) => el.scrollHeight <= el.clientHeight),
  ).toBe(true)
  await fits(page)
})

test("lesson input and scrubbing stay reachable in both orientations", async ({
  page,
}) => {
  await page.goto("/en/learn/introduction")
  const lesson = page.locator("article aside")
  const input = lesson.getByRole("textbox")
  const slider = lesson.locator("[data-slot=slider]")
  await touchTarget(input)
  await touchTarget(slider)
  await input.fill("2")
  await page.setViewportSize(landscape)
  await expect(lesson.getByRole("status")).toHaveText(
    "2 at position 1 is not in the alphabet.",
  )
  await input.fill("1011")
  await touchTarget(slider)
  await slider.tap({ position: { x: 5, y: 5 } })
  await expect(lesson.getByRole("slider")).toHaveAttribute("aria-valuenow", "0")
  await page.setViewportSize(compact)
  expect((await lesson.boundingBox())!.x).toBeGreaterThan(compact.width / 2)
  await button(page, "Open in simulator").tap()
  await expect(page.getByRole("textbox", { name: "Input string" })).toHaveValue(
    "1011",
  )
  await fits(page)
})

test("converter keeps the result and handoff visible after running and rotating", async ({
  page,
}) => {
  await page.goto("/en/converter")
  const operation = page.getByRole("combobox", { name: "Operation" })
  await touchTarget(operation)
  await operation.tap()
  await page.getByRole("option", { name: "Minimize DFA" }).tap()
  await page.getByRole("combobox", { name: "Machine" }).tap()
  await page.getByRole("option", { name: /Exactly two 0s/ }).tap()
  await button(page, "Run").tap()
  const open = button(page, "Open in simulator")
  for (const viewport of [portrait, landscape]) {
    await page.setViewportSize(viewport)
    await touchTarget(open)
    await touchTarget(button(page, "Fit diagram"))
    await fits(page)
  }
  await page.setViewportSize(compact)
  await touchTarget(button(page, "Pan & zoom"))
  await button(page, "Pan & zoom").tap()
  await button(page, "Fit diagram").tap()
  await expect(button(page, "Pan & zoom")).toBeVisible()
  await fits(page)
})
