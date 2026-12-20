import { Header } from "@/components/common/header"
import { JsonLd } from "@/components/common/json-ld"
import { Reveal } from "@/components/common/reveal"
import { ScrollTo } from "@/components/common/scroll-to"
import { SiteFooter } from "@/components/common/site-footer"
import { ArrowRight } from "@/components/icons"
import { Canvas } from "@/components/simulator/canvas"
import { Button } from "@/components/ui/button"
import { Config } from "@/config"
import { examples } from "@/data/examples"
import { findExample } from "@/data/examples/library"
import { Link } from "@/i18n/navigation"
import { simulate } from "@/lib/automata/engine/simulate"
import { useTranslations } from "next-intl"
import { DfaPreview } from "./dfa-preview"
import { Practice } from "./practice"

const evenZeros = findExample("even-zeros")!.machine
const samples = ["101", "1001", "000", ""].map((input) => ({
  input,
  accepted: simulate(evenZeros, input).status === "accepted",
}))

const machines = [
  ["DFA", "dfa", "even-zeros"],
  ["NFA", "nfa", "nfa-ends-in-01"],
  ["ε-NFA", "epsilon", "optional-prefix"],
] as const

const tools = [
  ["build", "/simulator"],
  ["convert", "/converter"],
  ["study", "/learn"],
  ["save", "/projects"],
] as const

const sectionTitle =
  "text-balance text-3xl font-medium tracking-tight sm:text-4xl"
const split =
  "home-width grid items-center gap-10 split:grid-cols-[5fr_7fr] lg:gap-16"
const textLink =
  "inline-flex min-h-11 items-center gap-2 text-sm font-medium text-accent underline-offset-4 hover:underline"

export function Home() {
  const t = useTranslations("home")
  return (
    <div className="page-gradient home-gradient">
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
        <Reveal
          as="section"
          className="home-width grid items-center gap-10 pt-10 pb-16 sm:py-20 lg:min-h-[min(82svh,43rem)] lg:gap-16 split:grid-cols-[5fr_7fr]"
        >
          <div>
            <h1 className="text-[clamp(2rem,9vw,3.5rem)] leading-[1.06] font-medium tracking-[-0.015em] split:text-[clamp(2.5rem,4vw,3.5rem)]">
              {t("title")} <br />
              <span className="text-accent">{t("line")}</span>
            </h1>
            <p className="mt-6 max-w-[42ch] text-base leading-relaxed text-pretty text-secondary sm:text-lg">
              {t("description")}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm sm:gap-x-6">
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
                className="h-11 px-2 font-normal text-secondary sm:px-3"
              >
                {t("guide")}
              </ScrollTo>
            </div>
          </div>
          <DfaPreview />
        </Reveal>
        <section id="guide" className="border-y bg-surface py-16 sm:py-24">
          <Reveal className={split}>
            <div>
              <h2 className={sectionTitle}>{t("guide")}</h2>
              <ol className="mt-8 space-y-6">
                {(["arrows", "loop", "double"] as const).map((key) => (
                  <li key={key}>
                    <h3 className="font-medium">{t(key)}</h3>
                    <p className="mt-1 leading-relaxed text-pretty text-secondary">
                      {t(`${key}Answer`)}
                    </p>
                  </li>
                ))}
              </ol>
              <Link
                href="/learn/states-and-transitions"
                className={`mt-4 ${textLink}`}
              >
                {t("guideLink")}
                <ArrowRight className="size-4" />
              </Link>
            </div>
            <figure className="min-w-0 text-center">
              <div className="h-44 sm:h-56">
                <Canvas machine={examples.dfa} preview />
              </div>
              <figcaption className="mx-auto max-w-sm text-sm text-secondary">
                {t("machineCaption")}
              </figcaption>
            </figure>
          </Reveal>
        </section>

        <section className="home-width py-16 sm:py-24">
          <Reveal>
            <h2 className={sectionTitle}>{t("kinds")}</h2>
            <p className="mt-4 max-w-xl leading-relaxed text-secondary">
              {t("kindsIntro")}
            </p>
            <ul className="mt-10 divide-y border-y">
              {machines.map(([type, key, slug]) => (
                <li
                  key={key}
                  className="grid items-baseline gap-x-8 gap-y-2 py-6 md:grid-cols-[7rem_1fr_14rem] lg:grid-cols-[10rem_1fr_16rem]"
                >
                  <h3 className="font-mono text-xl font-medium">{type}</h3>
                  <p className="max-w-xl leading-relaxed text-secondary">
                    {t(key)}
                  </p>
                  <Link
                    href={`/examples/${slug}`}
                    className={`${textLink} md:justify-self-end`}
                  >
                    {t(`${key}Link`)}
                    <ArrowRight className="size-4 shrink-0" />
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/examples" className={`mt-4 ${textLink}`}>
              {t("allExamples")}
              <ArrowRight className="size-4" />
            </Link>
          </Reveal>
        </section>

        <section className="border-y bg-surface py-16 sm:py-24">
          <Reveal className={split}>
            <div>
              <h2 className={sectionTitle} id="practice-title">
                {t("practiceTitle")}
              </h2>
              <p className="mt-4 max-w-lg leading-relaxed text-pretty text-secondary">
                {t("practiceIntro")}
              </p>
            </div>
            <Practice samples={samples} />
          </Reveal>
        </section>

        <section className="home-width py-16 sm:py-24">
          <Reveal>
            <h2 className={sectionTitle}>{t("tools")}</h2>
            <ul className="mt-10 grid gap-x-16 gap-y-8 md:grid-cols-2">
              {tools.map(([key, href]) => (
                <li key={key} className="border-t pt-4">
                  <h3>
                    <Link
                      className="inline-flex min-h-11 items-center gap-2 text-lg font-medium transition-colors hover:text-accent"
                      href={href}
                    >
                      {t(key)}
                      <ArrowRight className="size-4 text-accent" />
                    </Link>
                  </h3>
                  <p className="mt-1 max-w-lg leading-relaxed text-secondary">
                    {t(`${key}Text`)}
                  </p>
                </li>
              ))}
            </ul>
          </Reveal>
        </section>
      </main>
      <SiteFooter />
    </div>
  )
}
