import { Brand, Header } from "@/components/common/header"
import { Link } from "@/i18n/navigation"
import { useTranslations } from "next-intl"
import type { ReactNode } from "react"

export function PageShell({
  title,
  description,
  actions,
  children,
}: {
  title: ReactNode
  description?: ReactNode
  actions?: ReactNode
  children: ReactNode
}) {
  const t = useTranslations("header")
  return (
    <>
      <Header />
      <main className="home-width pt-8 pb-20 sm:pt-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              {title}
            </h1>
            {description && (
              <p className="mt-3 text-base leading-relaxed text-secondary">
                {description}
              </p>
            )}
          </div>
          {actions}
        </div>
        <div className="mt-8 sm:mt-10">{children}</div>
      </main>
      <footer className="border-t">
        <div className="home-width flex flex-wrap items-center justify-between gap-4 py-8 text-sm text-secondary">
          <Brand />
          <nav aria-label={t("navigation")} className="flex flex-wrap gap-4">
            <Link href="/simulator" className="hover:text-foreground">
              {t("open")}
            </Link>
            <Link href="/examples" className="hover:text-foreground">
              {t("examples")}
            </Link>
            <Link href="/learn" className="hover:text-foreground">
              {t("learn")}
            </Link>
            <Link href="/about" className="hover:text-foreground">
              {t("about")}
            </Link>
          </nav>
        </div>
      </footer>
    </>
  )
}
