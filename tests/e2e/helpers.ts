import type { Page } from "@playwright/test"

export async function newProject(page: Page) {
  await page.goto("/en/projects")
  await page.getByRole("button", { name: "New project" }).click()
  await page.waitForURL("**/en/simulator")
}

export async function setCell(
  page: Page,
  from: string,
  symbol: string,
  to: string,
) {
  await page
    .getByRole("button", { name: new RegExp(`^From ${from} on ${symbol}:`) })
    .click()
  await page.getByRole("dialog").getByText(to, { exact: true }).click()
  await page.keyboard.press("Escape")
}

export async function openSection(page: Page, name: string | RegExp) {
  const analysis = page.getByRole("button", { name: "Analysis", exact: true })
  if ((await analysis.getAttribute("aria-expanded")) !== "true")
    await analysis.click()
  const trigger = page.getByRole("button", { name })
  if ((await trigger.getAttribute("aria-expanded")) !== "true")
    await trigger.click()
}

export async function addState(page: Page, label: string) {
  const field = page.getByRole("textbox", { name: "New state name" }).first()
  await field.fill(label)
  await field.press("Enter")
}
