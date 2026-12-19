"use client"

import { Menu, Moon, Sun } from "@/components/icons"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Link, usePathname } from "@/i18n/navigation"
import { rememberLocale } from "@/utils/locale"
import { useLocale, useTranslations } from "next-intl"
import { useTheme } from "next-themes"

export function Brand() {
  return (
    <Link
      href="/"
      className="inline-flex h-9 items-center gap-2 font-display text-lg font-semibold tracking-tight"
    >
      <svg viewBox="0 0 512 512" className="size-7" aria-hidden="true">
        <rect width="512" height="512" rx="116" className="fill-accent" />
        <g
          transform="translate(-7 8)"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="30"
          className="stroke-background"
        >
          <circle cx="164" cy="348" r="48" />
          <path d="M212 348C280 348 326 316 340 266M304 286 340 262 358 302" />
          <circle cx="352" cy="154" r="64" />
          <circle
            cx="352"
            cy="154"
            r="24"
            className="fill-background stroke-none"
          />
        </g>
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
          onClick={() => rememberLocale(target)}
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

const links = [
  ["/examples", "examples"],
  ["/learn", "learn"],
  ["/converter", "converter"],
  ["/playground", "playground"],
  ["/projects", "projects"],
] as const

export function Header() {
  const t = useTranslations("header")
  const pathname = usePathname()
  return (
    <header className="home-width flex h-14 items-center gap-2 sm:gap-4">
      <Brand />
      <nav
        className="ms-4 hidden gap-5 text-sm text-secondary md:flex"
        aria-label={t("navigation")}
      >
        {links.map(([href, key]) => (
          <Link
            key={href}
            href={href}
            aria-current={pathname.startsWith(href) ? "page" : undefined}
            className="hover:text-foreground aria-[current=page]:text-foreground"
          >
            {t(key)}
          </Link>
        ))}
      </nav>
      <div className="ms-auto flex items-center gap-1">
        <Settings />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              aria-label={t("menu")}
            >
              <Menu />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem asChild>
              <Link href="/simulator">{t("open")}</Link>
            </DropdownMenuItem>
            {links.map(([href, key]) => (
              <DropdownMenuItem key={href} asChild>
                <Link href={href}>{t(key)}</Link>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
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
