import { appName } from "@/config"
import { pageMetadata } from "@/config/metadata"
import bn from "@/i18n/messages/bn.json"
import en from "@/i18n/messages/en.json"
import request from "@/i18n/request"
import { afterEach, expect, test, vi } from "vitest"

const rootLocale = vi.hoisted(() => vi.fn())
vi.mock("next/root-params", () => ({ locale: rootLocale }))
vi.mock("next-intl/server", () => ({
  getRequestConfig: (factory: unknown) => factory,
  getTranslations: async ({
    locale,
    namespace,
  }: {
    locale: string
    namespace: string
  }) => {
    const messages = locale === "bn" ? bn : en
    if (namespace !== "home") throw new Error(namespace)
    return (key: keyof typeof messages.home) => messages.home[key]
  },
}))
afterEach(() => {
  vi.unstubAllEnvs()
  rootLocale.mockReset()
})

test.each([
  ["bn", undefined, "bn"],
  ["en", undefined, "en"],
  ["unknown", undefined, "en"],
  ["en", "bn", "bn"],
  ["bn", "en", "en"],
  ["bn", "unsupported", "en"],
])(
  "resolves root %s with override %s to %s",
  async (root, locale, expected) => {
    rootLocale.mockResolvedValue(root)
    const result = await request({
      locale,
      requestLocale: Promise.resolve(undefined),
    })
    expect(result.locale).toBe(expected)
    expect(result.messages).toEqual(expected === "bn" ? bn : en)
    expect(rootLocale).toHaveBeenCalledTimes(locale === undefined ? 1 : 0)
  },
)

for (const locale of ["en", "bn"]) {
  const brand = locale === "bn" ? "ফাইনাইট" : "Finite"
  const messages = locale === "bn" ? bn : en
  test.each([
    ["/", `${brand} – Title`],
    ["/about", "Title"],
    ["/learn/dfa", `Title · ${brand}`],
  ])(`${locale} metadata for %s`, async (path, title) => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://example.org")
    const meta = await pageMetadata(locale, path, "Title", "Description")
    const suffix = path === "/" ? "" : path
    const canonical = "/" + locale + suffix
    const images = [
      {
        url: locale === "bn" ? "/og-bn.png" : "/og.png?v=finite",
        width: 1200,
        height: 630,
        alt: messages.home.socialImageAlt,
      },
    ]
    expect(appName(locale)).toBe(brand)
    expect(meta.metadataBase?.toString()).toBe("https://example.org/")
    expect(meta).toMatchObject({
      title,
      description: "Description",
      alternates: {
        canonical,
        languages: {
          en: "/en" + suffix,
          bn: "/bn" + suffix,
          "x-default": "/en" + suffix,
        },
      },
      openGraph: {
        title,
        siteName: brand,
        url: canonical,
        locale: locale === "bn" ? "bn_BD" : "en_US",
        images,
      },
      twitter: { title, card: "summary_large_image", images },
    })
  })
}
