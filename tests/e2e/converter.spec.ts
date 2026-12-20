import { expect, test, type Page } from "@playwright/test"

test.describe("embedded converter graph", () => {
  test.use({
    viewport: { width: 394, height: 853 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  })

  async function openResult(page: Page, gesture: "wheel" | "touch") {
    const button = (name: string) =>
      page.getByRole("button", { name, exact: true })
    await page.goto("/en/converter")
    await page.getByRole("combobox", { name: "Operation" }).click()
    await page.getByRole("option", { name: "Minimize DFA" }).click()
    await page.getByRole("combobox", { name: "Machine" }).click()
    await page.getByRole("option", { name: /Exactly two 0s/ }).click()
    await button("Run").click()
    const pane = page
      .locator("section")
      .filter({
        has: page.getByRole("heading", { name: "Result", exact: true }),
      })
      .locator("[data-canvas-pane]")
    const node = pane.locator("[data-state-id]").first()
    await expect(node).toBeVisible()
    await pane.evaluate((el) =>
      el.scrollIntoView({ behavior: "instant", block: "center" }),
    )
    await expect(pane).toBeInViewport({ ratio: 1 })
    const scroll = () => page.evaluate(() => window.scrollY)
    const transform = () =>
      pane
        .locator(":scope > div")
        .evaluate((el) => getComputedStyle(el).transform)
    const session = await page.context().newCDPSession(page)
    async function drag() {
      const box = (await pane.boundingBox())!
      const x = box.x + box.width / 2
      const y = box.y + box.height / 2
      if (gesture === "wheel") {
        await page.mouse.move(x, y)
        await page.mouse.wheel(0, 240)
        return
      }
      for (let i = 0; i <= 8; i++) {
        await session.send("Input.dispatchTouchEvent", {
          type: i === 0 ? "touchStart" : "touchMove",
          touchPoints: [{ x, y: y - i * 14 }],
        })
      }
      await session.send("Input.dispatchTouchEvent", {
        type: "touchEnd",
        touchPoints: [],
      })
    }
    return { button, pane, scroll, transform, drag }
  }

  test("Done releases a panned graph even without a synthesized click", async ({
    page,
  }) => {
    const { button, pane, drag, scroll, transform } = await openResult(
      page,
      "touch",
    )
    await button("Pan & zoom").tap()
    await expect(pane).toHaveCSS("touch-action", "none")
    const initial = await transform()
    await drag()
    await expect.poll(transform).not.toBe(initial)
    const done = button("Done")
    await done.evaluate((element) => {
      element.addEventListener("touchend", (event) => event.preventDefault(), {
        once: true,
        passive: false,
      })
    })
    await done.tap()
    await expect(pane).toHaveCSS("touch-action", "auto")
    await button("Pan & zoom").press("Enter")
    await expect(pane).toHaveCSS("touch-action", "none")
    await done.press("Space")
    await expect(pane).toHaveCSS("touch-action", "auto")
    const before = await scroll()
    await drag()
    await expect.poll(scroll).toBeGreaterThan(before + 40)
  })

  for (const gesture of ["wheel", "touch"] as const) {
    test(`${gesture} over a minimized DFA scrolls the page by default`, async ({
      page,
    }) => {
      const { drag, scroll, transform } = await openResult(page, gesture)
      const initial = await transform()
      const before = await scroll()
      await drag()
      await expect.poll(scroll).toBeGreaterThan(before + 40)
      expect(await transform()).toBe(initial)
    })

    test(`${gesture} controls the graph on request and fit restores page navigation`, async ({
      page,
    }) => {
      const { button, pane, drag, scroll, transform } = await openResult(
        page,
        gesture,
      )
      const initial = await transform()
      await button("Zoom in").tap()
      await expect.poll(transform).not.toBe(initial)
      await button("Fit diagram").tap()
      await expect.poll(transform).toBe(initial)
      await button("Pan & zoom").tap()
      await expect(pane).toHaveCSS("touch-action", "none")
      const exploring = await scroll()
      await drag()
      await expect.poll(transform).not.toBe(initial)
      expect(await scroll()).toBe(exploring)
      await button("Done").tap()
      await expect(pane).toHaveCSS("touch-action", "auto")
      await button("Pan & zoom").tap()
      await button("Fit diagram").tap()
      await expect.poll(transform).toBe(initial)
      await expect(button("Pan & zoom")).toBeVisible()
      const restored = await scroll()
      await drag()
      await expect.poll(scroll).toBeGreaterThan(restored + 40)
      expect(await transform()).toBe(initial)
    })
  }
})

test("all operations clear stale results and render their output @mobile", async ({
  page,
}) => {
  await page.goto("/en/examples/ends-in-1")
  await page.getByRole("button", { name: "Open in converter" }).click()
  for (const operation of [
    "NFA to DFA",
    "ε-NFA to NFA",
    "ε-NFA to DFA",
    "Minimize DFA",
    "Equivalence",
    "Language inclusion",
    "Union",
    "Intersection",
    "Difference",
    "Symmetric difference",
    "Concatenation",
    "Complement",
    "Kleene star",
    "Emptiness and finiteness",
  ]) {
    await test.step(operation, async () => {
      await page.getByRole("combobox", { name: "Operation" }).click()
      await page.getByRole("option", { name: operation, exact: true }).click()
      await expect(
        page.getByText("Choose an operation and select Run."),
      ).toBeVisible()
      await page.getByRole("button", { name: "Run", exact: true }).click()
      const heading = [
        "Equivalence",
        "Language inclusion",
        "Emptiness and finiteness",
      ].includes(operation)
        ? operation
        : "Result"
      await expect(
        page.getByRole("heading", { name: heading, exact: true }),
      ).toBeVisible()
      expect(
        await page
          .locator("main")
          .evaluate((el) => el.scrollWidth - el.clientWidth),
      ).toBe(0)
    })
  }
})

test("convert an NFA to a DFA", async ({ page }) => {
  await page.goto("/en/examples/nfa-ends-in-01")
  await page.getByRole("button", { name: "Open in converter" }).click()
  await page.waitForURL("**/en/converter")
  await page.getByRole("button", { name: "Run" }).click()
  await expect(
    page.getByRole("heading", { name: "Subset mapping" }),
  ).toBeVisible()
  await expect(page.getByText("DFA · 3 states · 6 transitions")).toBeVisible()
})

test("minimize a DFA", async ({ page }) => {
  await page.goto("/en/converter")
  await page.getByRole("combobox", { name: "Operation" }).click()
  await page.getByRole("option", { name: "Minimize DFA" }).click()
  await page.getByRole("combobox", { name: "Machine" }).click()
  await page.getByRole("option", { name: /Contains the substring 101/ }).click()
  await page.getByRole("button", { name: "Run" }).click()
  await expect(page.getByText("4 states before, 4 after.")).toBeVisible()
  await expect(
    page.getByRole("heading", { name: "Old to new states" }),
  ).toBeVisible()
})

test("a fresh converter starts with a branching NFA", async ({ page }) => {
  await page.goto("/en/converter")
  await expect(page.getByRole("combobox", { name: "Machine" })).toContainText(
    "NFA: strings ending in 01",
  )
})

test("opening a DFA in the converter keeps the selection and offers minimization", async ({
  page,
}) => {
  await page.goto("/en/examples/ends-in-1")
  await page.getByRole("button", { name: "Open in converter" }).click()
  await expect(page.getByRole("combobox", { name: "Machine" })).toContainText(
    "Binary strings ending in 1",
  )
  await expect(page.getByRole("combobox", { name: "Operation" })).toContainText(
    "Minimize DFA",
  )
})
