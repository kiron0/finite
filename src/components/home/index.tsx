import { Header } from "@/components/common/header"
import { JsonLd } from "@/components/common/json-ld"
import { ScrollTo } from "@/components/common/scroll-to"
import { SiteFooter } from "@/components/common/site-footer"
import { ArrowRight } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { Config } from "@/config"
import { Link } from "@/i18n/navigation"
import { useTranslations } from "next-intl"
import { DfaPreview } from "./dfa-preview"

export function Home() {
  const t = useTranslations("home")
  return (
    <>
      <Header />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: Config.title,
          description: t("description"),
          applicationCategory: "EducationalApplication",
          operatingSystem: "Any",
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        }}
      />
      <main>
        <section className="home-width grid items-center gap-10 pt-10 pb-16 sm:py-20 lg:min-h-[min(90svh,46rem)] lg:grid-cols-[5fr_7fr] lg:gap-14">
          <div>
            <h1 className="text-[clamp(2.5rem,4.25vw,3.625rem)] leading-[1.06] font-medium tracking-[-0.015em]">
              {t("title")}
              <br />
              <span className="inline-block text-balance text-accent">
                {t("line")}
              </span>
            </h1>
            <p className="mt-6 max-w-[42ch] text-base leading-relaxed text-pretty text-secondary sm:text-lg">
              {t("description")}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
              <Button
                asChild
                variant="default"
                className="h-11 rounded-lg has-[>svg]:px-4"
              >
                <Link href="/simulator">
                  {t("action")}
                  <ArrowRight />
                </Link>
              </Button>
              <ScrollTo
                target="guide"
                variant="ghost"
                className="h-11 px-3 font-normal text-secondary"
              >
                {t("guide")}
              </ScrollTo>
            </div>
          </div>
          <DfaPreview />
        </section>
        <section id="guide" className="border-y bg-surface">
          <div className="home-width py-14 sm:py-20">
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              {t("guide")}
            </h2>
            <ol className="mt-8 grid gap-8 md:grid-cols-3 md:gap-12">
              {(["arrows", "loop", "double"] as const).map((key, index) => (
                <li key={key}>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm text-accent">
                      0{index + 1}
                    </span>
                    <h3 className="font-medium">{t(key)}</h3>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-secondary">
                    {t(`${key}Answer`)}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
