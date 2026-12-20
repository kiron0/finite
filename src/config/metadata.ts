import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { appName, Config, siteUrl } from "."

export async function pageMetadata(
  locale: string,
  path: string,
  title: string,
  description: string,
): Promise<Metadata> {
  const suffix = path === "/" ? "" : path
  const brand = appName(locale)
  const fullTitle =
    path === "/"
      ? `${brand} – ${title}`
      : path === "/about"
        ? title
        : `${title} · ${brand}`
  const home = await getTranslations({ locale, namespace: "home" })
  const image = {
    url: locale === "bn" ? "/og-bn.png" : "/og.png?v=finite",
    width: 1200,
    height: 630,
    alt: home("socialImageAlt"),
  }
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
      siteName: brand,
      title: fullTitle,
      description,
      locale: locale === "bn" ? "bn_BD" : "en_US",
      url: `/${locale}${suffix}`,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [image],
    },
  }
}
