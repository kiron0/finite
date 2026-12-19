import { siteUrl } from "@/config"
import { library } from "@/data/examples/library"
import { lessons } from "@/data/lessons"
import type { MetadataRoute } from "next"

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl()
  const paths = [
    "",
    "/simulator",
    "/simulator/dfa",
    "/simulator/nfa",
    "/simulator/epsilon-nfa",
    "/examples",
    ...library.map((example) => `/examples/${example.slug}`),
    "/learn",
    ...lessons.map((lesson) => `/learn/${lesson.slug}`),
    "/converter",
    "/playground",
    "/about",
  ]
  return paths.flatMap((path) =>
    ["en", "bn"].map((locale) => ({
      url: `${base}/${locale}${path}`,
      changeFrequency: "monthly" as const,
      priority: path === "" ? 1 : 0.7,
      alternates: {
        languages: { en: `${base}/en${path}`, bn: `${base}/bn${path}` },
      },
    })),
  )
}
