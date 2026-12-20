import { Header } from "@/components/common/header"
import { Reveal } from "@/components/common/reveal"
import { SiteFooter } from "@/components/common/site-footer"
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
  return (
    <div className="page-gradient flex min-h-dvh flex-col">
      <Header />
      <main className="home-width w-full pt-8 pb-20 sm:pt-12">
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              {title}
            </h1>
            {description && (
              <p className="mt-3 text-base leading-relaxed text-secondary">
                {description}
              </p>
            )}
          </div>
          {actions}
        </Reveal>
        <div className="mt-8 sm:mt-10">{children}</div>
      </main>
      <SiteFooter />
    </div>
  )
}
