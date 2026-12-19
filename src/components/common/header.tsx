"use client"

import { Button } from "@/components/ui/button"
import { Link, usePathname } from "@/i18n/navigation"
import { Languages, Moon, Sun } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"
import { useTheme } from "next-themes"
import Image from "next/image"

export function Header() {
  const t = useTranslations("header")
  const simulator = useTranslations("simulator")
  const target = useLocale() === "en" ? "bn" : "en"
  const pathname = usePathname()
  const { setTheme } = useTheme()
  return (
    <header className="border-b border-border bg-surface">
      <div className="page-width flex flex-wrap items-center gap-x-3 sm:gap-x-8">
        <Link
          href="/"
          className="inline-flex h-16 items-center gap-1 text-xl font-semibold tracking-tight sm:gap-2 sm:text-2xl"
        >
          <Image
            src="/logo.svg"
            width={32}
            height={32}
            alt=""
            loading="eager"
            unoptimized
          />
          Finit
        </Link>
        <nav aria-label={t("navigation")} className="flex gap-6">
          {(["/", "/simulator"] as const).map((href) => (
            <Link
              key={href}
              href={href}
              aria-current={pathname === href ? "page" : undefined}
              className="flex h-16 items-center border-b-2 border-transparent text-sm font-medium text-secondary hover:text-foreground aria-[current=page]:border-accent aria-[current=page]:text-accent max-sm:aria-[current=page]:hidden"
            >
              {href === "/" ? t("learn") : simulator("title")}
            </Link>
          ))}
        </nav>
        <div
          role="group"
          aria-label={t("settings")}
          className="ms-auto flex items-center sm:gap-2"
        >
          <Button asChild variant="ghost" className="max-sm:has-[>svg]:px-1">
            <Link
              href={pathname}
              locale={target}
              lang={target}
              aria-label={t("switchLanguage")}
            >
              <Languages className="hidden sm:block" aria-hidden="true" />
              {target === "bn" ? "বাংলা" : "English"}
            </Link>
          </Button>
          <span className="hidden h-5 w-px bg-border sm:block" />
          <Button
            type="button"
            variant="ghost"
            size="icon-lg"
            onClick={() =>
              setTheme(
                document.documentElement.classList.contains("dark")
                  ? "light"
                  : "dark",
              )
            }
            aria-label={t("switchTheme")}
          >
            <Sun aria-hidden="true" className="hidden dark:block" />
            <Moon aria-hidden="true" className="dark:hidden" />
          </Button>
        </div>
      </div>
    </header>
  )
}
