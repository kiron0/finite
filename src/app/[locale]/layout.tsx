import "@xyflow/react/dist/style.css"
import "katex/dist/katex.min.css"
import "@fontsource-variable/mona-sans"
import "@fontsource-variable/hubot-sans"
import "@fontsource-variable/jetbrains-mono"
import "@fontsource-variable/noto-sans-bengali"
import "@/styles/globals.css"
import { Config } from "@/config"
import { pageMetadata } from "@/config/metadata"
import { routing } from "@/i18n/routing"
import { Providers } from "@/providers"
import type { Metadata } from "next"
import { hasLocale, NextIntlClientProvider } from "next-intl"
import { getTranslations, setRequestLocale } from "next-intl/server"
import { notFound } from "next/navigation"
import type { ReactNode } from "react"

type Props = { params: Promise<{ locale: string }> }

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  const t = await getTranslations({ locale, namespace: "home" })
  const base = await pageMetadata(locale, "/", Config.title, t("description"))
  return {
    ...base,
    applicationName: Config.title,
    authors: [{ name: Config.author.name, url: Config.author.url }],
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "any" },
        { url: "/icon.svg", type: "image/svg+xml" },
        { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
        { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      ],
      apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
    },
    openGraph: {
      ...base.openGraph,
      images: [
        { url: "/og.png", width: 1200, height: 630, alt: t("socialImageAlt") },
      ],
    },
  }
}

export default async function LocaleLayout({
  children,
  params,
}: Props & { children: ReactNode }) {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  setRequestLocale(locale)
  return (
    <html lang={locale} suppressHydrationWarning>
      <body>
        <NextIntlClientProvider>
          <Providers>{children}</Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
