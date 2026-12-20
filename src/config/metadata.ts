import type { Metadata } from "next"
import { Config, siteUrl } from "."

export async function pageMetadata(
  locale: string,
  path: string,
  title: string,
  description: string,
): Promise<Metadata> {
  const suffix = path === "/" ? "" : path
  const fullTitle =
    path === "/" ? `${Config.title} – ${title}` : `${title} · ${Config.title}`
  return {
    title: fullTitle,
    description,
    keywords: [...Config.keywords],
    metadataBase: new URL(siteUrl()),
    alternates: {
      canonical: `/${locale}${suffix}`,
      languages: {
        en: `/en${suffix}`,
        bn: `/bn${suffix}`,
        "x-default": `/en${suffix}`,
      },
    },
    openGraph: {
      type: "website",
      siteName: Config.title,
      title: fullTitle,
      description,
      locale: locale === "bn" ? "bn_BD" : "en_US",
      url: `/${locale}${suffix}`,
      images: [{ url: "/og.png", width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: ["/og.png"],
    },
  }
}
