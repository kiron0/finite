"use client"

import { Menu, Moon, Sun } from "@/components/icons"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Config } from "@/config"
import { Link, usePathname } from "@/i18n/navigation"
import { cn } from "@/lib/utils"
import { useTheme } from "@/providers/theme"
import { rememberLocale } from "@/utils/locale"
import { useLocale, useTranslations } from "next-intl"
import { useEffect, useState, useSyncExternalStore } from "react"

export function Brand() {
  return (
    <Link
      href="/"
      className="inline-flex h-9 shrink-0 items-center gap-2 text-lg font-semibold tracking-tight max-[22.5rem]:gap-1.5 max-[22.5rem]:text-base"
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
      {Config.title}
    </Link>
  )
}

export function LanguageSwitch({ className }: { className?: string }) {
  const target = useLocale() === "en" ? "bn" : "en"
  const pathname = usePathname()
  const t = useTranslations("header")
  return (
    <Button asChild variant="ghost" size="sm" className={cn("px-2", className)}>
      <Link
        href={pathname}
        locale={target}
        lang={target}
        scroll={false}
        replace
        aria-label={t("switchLanguage")}
        onClick={() => rememberLocale(target)}
      >
        {target === "bn" ? "বাংলা" : "English"}
      </Link>
    </Button>
  )
}

export function Settings() {
  const t = useTranslations("header")
  const { resolvedTheme, setTheme } = useTheme()
  return (
    <div
      className="flex items-center gap-1"
      role="group"
      aria-label={t("settings")}
    >
      <LanguageSwitch />
      <Button
        variant="ghost"
        size="icon"
        aria-label={t("switchTheme")}
        title={t("switchTheme")}
        onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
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

function subscribeToScroll(change: () => void) {
  window.addEventListener("scroll", change, { passive: true })
  return () => window.removeEventListener("scroll", change)
}

function useScrolled() {
  return useSyncExternalStore(
    subscribeToScroll,
    () => window.scrollY > 4,
    () => false,
  )
}

export function Header() {
  const t = useTranslations("header")
  const pathname = usePathname()
  const scrolled = useScrolled()
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!open) return
    const wide = window.matchMedia("(min-width: 48rem)")
    const close = () => setOpen(false)
    wide.addEventListener("change", close)
    return () => wide.removeEventListener("change", close)
  }, [open])
  const current = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`)
  return (
    <header
      data-scrolled={scrolled || undefined}
      className="sticky top-0 z-40 border-b border-transparent transition-colors duration-200 data-scrolled:border-border data-scrolled:bg-background motion-reduce:transition-none"
    >
      <div className="home-width flex h-14 items-center gap-2 sm:gap-4">
        <Brand />
        <nav
          className="ms-4 hidden gap-5 text-sm text-secondary md:flex"
          aria-label={t("navigation")}
        >
          {links.map(([href, key]) => (
            <Link
              key={href}
              href={href}
              aria-current={current(href) ? "page" : undefined}
              className="py-2 transition-colors hover:text-foreground aria-[current=page]:text-foreground"
            >
              {t(key)}
            </Link>
          ))}
        </nav>
        <div className="ms-auto flex items-center gap-1">
          <Settings />
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  className="max-md:size-11 md:hidden"
                  aria-label={t("menu")}
                />
              }
            >
              <Menu />
            </SheetTrigger>
            <SheetContent side="right" closeLabel={t("closeMenu")}>
              <SheetHeader>
                <SheetTitle className="flex h-10 items-center">
                  {t("menu")}
                </SheetTitle>
              </SheetHeader>
              <nav
                aria-label={t("navigation")}
                className="-mx-2 flex flex-col gap-0.5 text-base"
              >
                {links.map(([href, key]) => (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setOpen(false)}
                    aria-current={current(href) ? "page" : undefined}
                    className="flex min-h-11 items-center rounded-lg px-3 text-secondary transition-colors hover:bg-muted hover:text-foreground aria-[current=page]:bg-muted aria-[current=page]:font-medium aria-[current=page]:text-foreground"
                  >
                    {t(key)}
                  </Link>
                ))}
              </nav>
              <Button
                asChild
                variant="default"
                className="mt-auto h-11 rounded-lg"
              >
                <Link href="/simulator" onClick={() => setOpen(false)}>
                  {t("open")}
                </Link>
              </Button>
            </SheetContent>
          </Sheet>
        </div>
        <Button
          variant="default"
          size="sm"
          asChild
          className="hidden rounded-lg sm:inline-flex"
        >
          <Link href="/simulator">{t("open")}</Link>
        </Button>
      </div>
    </header>
  )
}
