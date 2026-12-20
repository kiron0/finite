import { expect, test } from "@playwright/test"

test("sections reveal once as they enter the viewport @mobile", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.goto("/en")
  const tools = page.locator("main > section:last-child .reveal")
  await expect(tools).toHaveAttribute("data-reveal-pending", "")
  await tools.scrollIntoViewIfNeeded()
  await expect(tools).toHaveCSS("animation-name", "reveal-section")
  await expect(tools).toHaveCSS("opacity", "1")
  await page.getByRole("heading", { level: 1 }).scrollIntoViewIfNeeded()
  await expect(tools).not.toBeInViewport()
  await expect(tools).toHaveCSS("opacity", "1")
})

test("reduced motion keeps offscreen content visible and the simulator still @mobile", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/bn/learn")
  const lesson = page.locator("main li").last()
  await expect(lesson).toHaveCSS("animation-name", "none")
  await expect(lesson).toHaveCSS("opacity", "1")
  await lesson.getByRole("link").focus()
  await expect(lesson).toBeInViewport()
  await page.goto("/bn/simulator")
  await expect(page.locator(".workspace-art")).toHaveCSS(
    "animation-name",
    "none",
  )
  await expect(page.locator(".workspace-controls")).toHaveCSS(
    "animation-name",
    "none",
  )
})

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false })

  test("sections remain readable without an observer", async ({ page }) => {
    await page.goto("/en")
    await expect(page.locator("footer")).toHaveCSS("opacity", "1")
    await expect(page.locator("[data-reveal-pending]")).toHaveCount(0)
  })
})
