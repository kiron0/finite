import { expect, test, type Locator } from "@playwright/test"

async function bounds(target: Locator) {
  const box = await target.boundingBox()
  if (!box) throw new Error("Canvas element has no bounds")
  return box
}

test.beforeEach(async ({ page }) => {
  await page.goto("/en/simulator")
  await page.getByRole("button", { name: "Machine", exact: true }).click()
  await expect(page.locator("[data-state-id]").first()).toBeVisible()
})

test("drag a selection, undo as one edit, and zoom @mobile", async ({
  page,
}) => {
  const nodes = page.locator("[data-state-id]")
  const first = nodes.nth(0),
    second = nodes.nth(1)
  await first.click()
  await second.click({ modifiers: ["Shift"] })
  const a = await bounds(first),
    b = await bounds(second)
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2)
  await page.mouse.down()
  await page.mouse.move(a.x + a.width / 2 + 24, a.y + a.height / 2 + 40, {
    steps: 6,
  })
  await page.mouse.up()
  await expect
    .poll(async () => (await bounds(second)).y)
    .toBeCloseTo(b.y + 40, 0)
  await page.keyboard.press("ControlOrMeta+z")
  await expect.poll(async () => (await bounds(first)).x).toBeCloseTo(a.x, 0)
  expect((await bounds(second)).y).toBeCloseTo(b.y, 0)
  await page.getByRole("button", { name: "Zoom in", exact: true }).click()
  await expect
    .poll(async () => (await bounds(first)).width)
    .toBeGreaterThan(a.width)
})

test("connect states, edit grouped symbols and open a self-loop", async ({
  page,
}) => {
  const first = page.locator("[data-state-id]").first()
  const second = page.locator("[data-state-id]").nth(1)
  const handle = first.locator("[data-connector]")
  await handle.dragTo(second)
  const dialog = page.getByRole("dialog")
  await expect(dialog.getByText("Transition symbols")).toBeVisible()
  await dialog.getByRole("checkbox", { name: "0" }).click()
  await dialog.getByRole("button", { name: "Save" }).click()
  const label = page
    .locator("[data-from] text")
    .filter({ hasText: /0, 1|1, 0/ })
  await label.click()
  await expect(dialog.getByText("Transition symbols")).toBeVisible()
  await page.keyboard.press("Escape")
  await handle.dragTo(first)
  await expect(dialog.getByText("q₀ → q₀")).toBeVisible()
})

test("double-click, rename, context menu, lock and minimap", async ({
  page,
}) => {
  const pane = page.locator("[data-canvas-pane]")
  await pane.dblclick({ position: { x: 140, y: 160 } })
  const input = pane.getByRole("textbox")
  await input.fill("extra")
  await input.press("Enter")
  const node = pane.getByRole("group", { name: "State extra" })
  await node.click({ button: "right" })
  await expect(page.getByRole("menuitem", { name: /Duplicate/ })).toBeVisible()
  await page.keyboard.press("Escape")
  await page.getByRole("button", { name: "View options" }).click()
  await page.getByRole("menuitemcheckbox", { name: "Show minimap" }).click()
  await expect(page.getByRole("img", { name: "Show minimap" })).toBeVisible()
  await page.getByRole("button", { name: "Lock canvas" }).click()
  await expect(pane.locator("[data-connector]")).toHaveCount(0)
  await node.dblclick()
  await expect(input).toHaveCount(0)
})
