import { Button } from "@/components/ui/button"
import { Link } from "@/i18n/navigation"
import { ArrowRight, ChevronDown } from "lucide-react"
import { useTranslations } from "next-intl"
import { DfaPreview } from "./dfa-preview"

export function Home() {
  const t = useTranslations("home")
  return (
    <main className="page-width pb-16">
      <div className="flex flex-col items-start justify-between gap-4 pt-5 pb-5 sm:pt-12 sm:pb-9 lg:flex-row lg:items-center">
        <div>
          <h1 className="font-book text-[clamp(2.25rem,4.4vw,3.75rem)] leading-[1.1] font-medium tracking-[-0.035em] text-balance">
            {t("title")}
          </h1>
          <p className="mt-2 max-w-[68ch] leading-relaxed text-pretty text-secondary sm:mt-3 sm:text-lg">
            {t("description")}
          </p>
        </div>
        <Button
          asChild
          variant="default"
          className="hidden h-12 gap-4 text-base has-[>svg]:px-5 sm:inline-flex"
        >
          <Link href="/simulator">
            {t("action")}
            <ArrowRight aria-hidden="true" className="size-5" />
          </Link>
        </Button>
      </div>
      <DfaPreview />
      <section className="mt-10 grid items-start gap-4 md:grid-cols-[1fr_2fr] md:gap-8">
        <h2 className="font-book text-2xl font-medium sm:text-3xl">
          {t("guide")}
        </h2>
        <div className="divide-y divide-border border-y border-border">
          {(["arrows", "loop", "double"] as const).map((key) => (
            <details key={key} className="group">
              <summary className="flex list-none items-center justify-between gap-4 py-4 font-medium hover:text-accent [&::-webkit-details-marker]:hidden">
                {t(key)}
                <ChevronDown
                  aria-hidden="true"
                  className="size-4 shrink-0 group-open:rotate-180"
                />
              </summary>
              <p className="max-w-[68ch] pb-5 leading-relaxed text-secondary">
                {t(`${key}Answer`)}
              </p>
            </details>
          ))}
        </div>
      </section>
    </main>
  )
}
