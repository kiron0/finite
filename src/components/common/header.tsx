"use client"

import { Button } from "@/components/ui/button"
import { Link, usePathname } from "@/i18n/navigation"
import { Moon, Sun } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"
import { useTheme } from "next-themes"
import Image from "next/image"

export function Header() {
  const t = useTranslations("header")
  const locale = useLocale()
  const pathname = usePathname()
  const { setTheme } = useTheme()
  const target = locale === "en" ? "bn" : "en"
  return (
    <header className="border-b border-border">
      <div className="mx-auto flex min-h-16 max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-2 sm:px-8">
        <Link href="/" className="inline-flex items-center gap-2 font-semibold">
          <Image src="/logo.svg" width={28} height={28} alt="" unoptimized />
          Finit
        </Link>
        <nav aria-label={t("settings")} className="flex items-center gap-2">
          <Button asChild>
            <Link
              href={pathname}
              locale={target}
              lang={target}
              aria-label={t("switchLanguage")}
            >
              {target === "bn" ? "বাংলা" : "English"}
            </Link>
          </Button>
          <Button
            type="button"
            onClick={() =>
              setTheme(
                document.documentElement.classList.contains("dark")
                  ? "light"
                  : "dark",
              )
            }
            aria-label={t("switchTheme")}
            className="min-w-10 px-2"
          >
            <Sun aria-hidden="true" size={17} className="hidden dark:block" />
            <Moon aria-hidden="true" size={17} className="dark:hidden" />
          </Button>
        </nav>
      </div>
    </header>
  )
}
