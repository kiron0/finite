import "@xyflow/react/dist/style.css"
import "katex/dist/katex.min.css"
import "@fontsource-variable/geist"
import "@fontsource-variable/source-serif-4"
import "@fontsource-variable/geist-mono"
import "@fontsource-variable/noto-sans-bengali"
import "@/styles/globals.css"
import { Header } from "@/components/common/header"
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
  const description = t("description")
  const base =
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "http://localhost:3000")
  const image = {
    url: "/og.png",
    width: 1200,
    height: 630,
    alt: t("socialImageAlt"),
  }
  return {
    title: "Finit",
    description,
    metadataBase: new URL(base),
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "any" },
        { url: "/logo.svg", type: "image/svg+xml" },
      ],
    },
    openGraph: {
      type: "website",
      siteName: "Finit",
      title: "Finit",
      description,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: "Finit",
      description,
      images: [image],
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
          <Providers>
            <Header />
            {children}
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
