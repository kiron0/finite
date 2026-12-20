import { siteUrl } from "@/config"
import { cn } from "@/lib/utils"
import { browserStorage } from "@/stores/storage"
import { copyText } from "@/utils/clipboard"
import { downloadText, fileName, svgToPng } from "@/utils/download"
import { rememberLocale } from "@/utils/locale"
import { afterEach, expect, test, vi } from "vitest"

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  vi.useRealTimers()
})

for (const key of ["sessionStorage", "localStorage"] as const) {
  test(`${key} access can be denied without interrupting the current page`, () => {
    vi.stubGlobal(
      "window",
      Object.defineProperty({}, key, {
        get() {
          throw new DOMException("Blocked", "SecurityError")
        },
      }),
    )
    const storage = browserStorage(key)
    expect(storage.getItem("draft")).toBeNull()
    expect(() => storage.setItem("draft", "new")).not.toThrow()
    expect(() => storage.removeItem("draft")).not.toThrow()
  })

  test(`${key} removes only the requested record`, () => {
    const records = new Map<string, string>()
    vi.stubGlobal("window", {
      [key]: {
        getItem: (name: string) => records.get(name),
        setItem: (name: string, value: string) => records.set(name, value),
        removeItem: (name: string) => records.delete(name),
      },
    })
    const storage = browserStorage(key)
    storage.setItem("draft", "first")
    storage.setItem("backup", "second")
    storage.removeItem("draft")
    expect(storage.getItem("draft")).toBeNull()
    expect(storage.getItem("backup")).toBe("second")
  })
}

test.each([
  [" My MACHINE 01 ", "my-machine-01"],
  ["../a/b.c", "a-b-c"],
  ["!!!", "finite-machine"],
  ["", "finite-machine"],
  ["ＤＦＡ ₁", "dfa-1"],
  ["ক খ ১২", "ক-খ-১২"],
])("normalizes the download base name for %j", (name, expected) => {
  expect(fileName(name, "svg")).toBe(expected + ".svg")
})

test("downloads a UTF-8 blob and revokes the URL after the click", async () => {
  vi.useFakeTimers()
  const anchor = { href: "", download: "", click: vi.fn() }
  vi.stubGlobal("document", { createElement: vi.fn().mockReturnValue(anchor) })
  vi.stubGlobal("window", { setTimeout })
  const create = vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:test")
  const revoke = vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {})
  downloadText("ক,খ", "table.csv", "text/csv")
  const blob = create.mock.calls[0][0]
  if (!(blob instanceof Blob)) throw new Error("Expected a downloaded Blob")
  expect(await blob.text()).toBe("ক,খ")
  expect(blob.type).toBe("text/csv")
  expect(anchor).toMatchObject({ href: "blob:test", download: "table.csv" })
  expect(anchor.click).toHaveBeenCalledOnce()
  expect(revoke).not.toHaveBeenCalled()
  vi.runAllTimers()
  expect(revoke).toHaveBeenCalledWith("blob:test")
})

test.each(["success", "decode", "canvas", "png"])(
  "PNG conversion releases its URL on %s",
  async (outcome) => {
    const png = new Blob(["test"], { type: "image/png" })
    const image = {
      width: 100.1,
      height: 80.2,
      decode: async () => {
        if (outcome === "decode") throw new Error("decode")
      },
    }
    const context = { scale: vi.fn(), drawImage: vi.fn() }
    const canvas = {
      width: 0,
      height: 0,
      getContext: () => (outcome === "canvas" ? null : context),
      toBlob: (callback: BlobCallback, type: string) => {
        expect(type).toBe("image/png")
        callback(outcome === "png" ? null : png)
      },
    }
    vi.stubGlobal(
      "Image",
      class {
        constructor() {
          return image
        }
      },
    )
    vi.stubGlobal("document", { createElement: () => canvas })
    vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:source")
    const revoke = vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {})
    const conversion = svgToPng("<svg/>")
    if (outcome === "success") {
      await expect(conversion).resolves.toBe(png)
      expect(canvas).toMatchObject({ width: 201, height: 161 })
      expect(context.scale).toHaveBeenCalledWith(2, 2)
      expect(context.drawImage).toHaveBeenCalledWith(image, 0, 0)
    } else await expect(conversion).rejects.toThrow(outcome)
    expect(revoke).toHaveBeenCalledExactlyOnceWith("blob:source")
  },
)

test("copy text preserves Unicode and handles denied and absent clipboard access", async () => {
  const writeText = vi
    .fn()
    .mockResolvedValueOnce(undefined)
    .mockRejectedValueOnce(new Error("denied"))
  vi.stubGlobal("navigator", { clipboard: { writeText } })
  expect(await copyText("ক ε")).toBe(true)
  expect(writeText).toHaveBeenCalledWith("ক ε")
  expect(await copyText("text")).toBe(false)
  vi.stubGlobal("navigator", {})
  expect(await copyText("text")).toBe(false)
})

test.each(["en", "bn"])(
  "remembers %s across all routes for a year",
  (locale) => {
    vi.stubGlobal("document", { cookie: "" })
    rememberLocale(locale)
    expect(document.cookie).toBe(
      `NEXT_LOCALE=${locale}; path=/; max-age=31536000; samesite=lax`,
    )
  },
)

test.each([
  [
    "https://custom.example",
    "prod.example",
    "preview.example",
    "https://custom.example",
  ],
  [
    " https://custom.example/// ",
    undefined,
    undefined,
    "https://custom.example",
  ],
  [" ", "prod.example", undefined, "https://prod.example"],
  [undefined, "prod.example", "preview.example", "https://prod.example"],
  [undefined, undefined, "preview.example", "https://preview.example"],
  [undefined, undefined, undefined, "http://localhost:3000"],
])(
  "resolves site URL with environment precedence %#",
  (custom, production, preview, expected) => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", custom)
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", production)
    vi.stubEnv("VERCEL_URL", preview)
    expect(siteUrl()).toBe(expected)
  },
)

test("merges conditional classes without removing responsive variants", () => {
  expect(cn("p-2 md:p-4", false, ["p-6", { hidden: false, flex: true }])).toBe(
    "md:p-4 p-6 flex",
  )
})
