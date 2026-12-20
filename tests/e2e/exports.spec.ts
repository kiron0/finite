import { readFile } from "node:fs/promises"
import { expect, test } from "@playwright/test"

for (const format of ["json", "csv", "svg", "dot", "png"]) {
  test(`command palette exports a readable ${format} file for the active machine`, async ({
    page,
  }) => {
    await page.goto("/en/simulator")
    await page.getByRole("textbox", { name: "Project name" }).fill("Demo 01")
    await page.keyboard.press("ControlOrMeta+k")
    const palette = page.getByRole("dialog", { name: "Command palette" })
    await palette.getByRole("combobox").fill(format)
    const event = page.waitForEvent("download")
    await palette.getByRole("option", { name: new RegExp(format, "i") }).click()
    const download = await event
    expect(download.suggestedFilename()).toBe("demo-01." + format)
    const bytes = await readFile(await download.path())
    if (format === "png") {
      expect(bytes.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a")
      expect(bytes.readUInt32BE(16)).toBeGreaterThan(400)
      expect(bytes.readUInt32BE(20)).toBeGreaterThan(100)
    } else {
      const text = bytes.toString("utf8")
      if (format === "json")
        expect(JSON.parse(text)).toMatchObject({
          schemaVersion: 1,
          machine: { name: "Demo 01", type: "dfa", initialStateId: "q0" },
        })
      if (format === "csv")
        expect(text).toBe("State,0,1\r\n→ q₀,q₀,q₁\r\n* q₁,q₀,q₁\r\n")
      if (format === "dot") expect(text).toContain('"q0" -> "q1" [label="1"]')
      if (format === "svg") {
        expect(text).toContain('xmlns="http://www.w3.org/2000/svg"')
        expect(text.match(/<circle /g)).toHaveLength(3)
        expect(text).toContain(">q₁</text>")
      }
    }
  })
}
