"use client"

import { Button } from "@/components/ui/button"
import { Link, usePathname } from "@/i18n/navigation"
import { Moon, Sun } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"
import { useTheme } from "next-themes"

export function Brand() {
  return (
    <Link
      href="/"
      className="inline-flex h-9 items-center gap-2 font-display text-lg font-semibold tracking-tight"
    >
      <svg
        viewBox="0 0 28 28"
        className="size-6"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <circle cx="6" cy="20" r="4" />
        <path
          d="M10 20Q19 20 20 13m-4 2 4-3 3 4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="21" cy="6.5" r="5" className="stroke-accent" />
        <circle cx="21" cy="6.5" r="2" className="fill-accent stroke-none" />
      </svg>
      Finit
    </Link>
  )
}
export function Settings() {
  const target = useLocale() === "en" ? "bn" : "en"
  const pathname = usePathname()
  const t = useTranslations("header")
  const { setTheme } = useTheme()
  return (
    <div
      className="flex items-center gap-1"
      role="group"
      aria-label={t("settings")}
    >
      <Button asChild variant="ghost" size="sm" className="px-2">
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
        variant="ghost"
        size="icon"
        aria-label={t("switchTheme")}
        title={t("switchTheme")}
        onClick={() =>
          setTheme(
            document.documentElement.classList.contains("dark")
              ? "light"
              : "dark",
          )
        }
      >
        <Sun className="hidden dark:block" />
        <Moon className="dark:hidden" />
      </Button>
    </div>
  )
}

export function Header() {
  const t = useTranslations("header")
  return (
    <header className="home-width flex h-14 items-center gap-2 sm:gap-4">
      <Brand />
      <nav
        className="ms-5 hidden gap-6 text-sm text-secondary sm:flex"
        aria-label={t("navigation")}
      >
        <a href="#example" className="hover:text-foreground">
          {t("example")}
        </a>
        <a href="#guide" className="hover:text-foreground">
          {t("guide")}
        </a>
      </nav>
      <div className="ms-auto">
        <Settings />
      </div>
      <Button
        variant="default"
        size="sm"
        asChild
        className="hidden rounded-lg sm:inline-flex"
      >
        <Link href="/simulator">{t("open")}</Link>
      </Button>
    </header>
  )
}
