import { expect, test } from "@playwright/test"
import { library } from "../../src/data/examples/library"
import { lessons } from "../../src/data/lessons"

const routes = [
  "",
  "/about",
  "/projects",
  "/playground",
  "/converter",
  "/simulator",
  "/simulator/dfa",
  "/simulator/nfa",
  "/simulator/epsilon-nfa",
  "/learn",
  ...lessons.map((item) => `/learn/${item.slug}`),
  "/examples",
  ...library.map((item) => `/examples/${item.slug}`),
]
const paths = ["en", "bn"].flatMap((lang) =>
  routes.map((route) => `/${lang}${route}`),
)

test.use({ reducedMotion: "reduce" })

for (const path of paths) {
  test(`localized content, navigation and responsive layout on ${path}`, async ({
    page,
  }) => {
    const errors: string[] = []
    page.on("pageerror", (error) => errors.push(error.message))
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text())
    })
    const response = await page.goto(path)
    expect(response?.status()).toBe(200)
    await expect(page.locator("html")).toHaveAttribute("lang", path.slice(1, 3))
    await expect(page.locator("h1")).toHaveCount(1)
    await expect(page).toHaveTitle(/\S/)
    const canonical = await page
      .locator('link[rel="canonical"]')
      .getAttribute("href")
    expect(new URL(canonical!).pathname).toBe(path)
    const links = await page.evaluate(async () => {
      await document.fonts.ready
      return Array.from(document.links)
        .filter((link) => link.origin === location.origin)
        .map((link) => link.pathname)
    })
    expect(links.filter((link) => !paths.includes(link))).toEqual([])
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: width < 480 ? 700 : 900 })
      const overflow = await page.evaluate(async () => {
        await new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve)),
        )
        return Array.from(document.querySelectorAll("html,main,header,footer"))
          .filter((element) => element.scrollWidth > element.clientWidth + 1)
          .map((element) => element.tagName)
      })
      expect(overflow, `${width}px`).toEqual([])
    }
    expect(errors).toEqual([])
  })
}
