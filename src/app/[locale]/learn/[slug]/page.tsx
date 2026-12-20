import { JsonLd } from "@/components/common/json-ld"
import { MathExpression } from "@/components/common/math"
import { OpenMachine } from "@/components/common/open-machine"
import { PageShell } from "@/components/common/page-shell"
import { Reveal } from "@/components/common/reveal"
import { ArrowLeft, ArrowRight } from "@/components/icons"
import { LessonMachine } from "@/components/learn/lesson-machine"
import { pageMetadata } from "@/config/metadata"
import { findExample } from "@/data/examples/library"
import { findLesson, lessons } from "@/data/lessons"
import { Link } from "@/i18n/navigation"
import { routing } from "@/i18n/routing"
import { getTranslations, setRequestLocale } from "next-intl/server"
import { notFound } from "next/navigation"

type Props = { params: Promise<{ locale: string; slug: string }> }

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    lessons.map((lesson) => ({ locale, slug: lesson.slug })),
  )
}

export async function generateMetadata({ params }: Props) {
  const { locale, slug } = await params
  if (!findLesson(slug)) notFound()
  const t = await getTranslations({ locale, namespace: "lessons" })
  return pageMetadata(
    locale,
    `/learn/${slug}`,
    t(`items.${slug}.title`),
    t(`items.${slug}.summary`),
  )
}

export default async function Page({ params }: Props) {
  const { locale, slug } = await params
  setRequestLocale(locale)
  const found = findLesson(slug)
  if (!found) notFound()
  const { lesson, index } = found
  const t = await getTranslations({ locale, namespace: "lessons" })
  const example = findExample(lesson.example)!
  const examples = await getTranslations({ locale, namespace: "examples" })
  const key = `items.${slug}`
  const list = (name: string) => {
    const path = `${key}.${name}`
    // Format each entry so ICU escapes in set notation are resolved.
    return (t.raw(path) as string[]).map((_, i) => t(`${path}.${i}`))
  }
  const previous = lessons[index - 1]
  const next = lessons[index + 1]
  return (
    <PageShell
      title={t(`${key}.title`)}
      description={t(`${key}.summary`)}
      actions={
        <Link
          href="/learn"
          className="inline-flex items-center gap-1.5 text-sm text-secondary hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          {t("all")}
        </Link>
      }
    >
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "LearningResource",
          name: t(`${key}.title`),
          description: t(`${key}.summary`),
          inLanguage: locale,
          learningResourceType: "Lesson",
          position: index + 1,
          about: "Theory of Computation",
        }}
      />
      <article className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-10">
        <div className="max-lg:contents lg:space-y-8">
          <p className="font-mono text-xs text-accent">
            {t("lesson", { number: index + 1 })}
          </p>
          <Reveal as="section">
            <h2 className="font-medium">{t("definition")}</h2>
            <p className="mt-2 leading-relaxed text-secondary">
              {t(`${key}.definition`)}
            </p>
          </Reveal>
          <div className="order-last space-y-8">
            <Reveal as="section">
              <h2 className="font-medium">{t("notation")}</h2>
              <div className="mt-2 overflow-x-auto rounded-lg border bg-surface px-4 py-3">
                <MathExpression source={lesson.notation} />
              </div>
            </Reveal>
            <Reveal as="section">
              <h2 className="font-medium">{t("steps")}</h2>
              <ol className="mt-2 list-decimal space-y-1.5 ps-5 text-secondary">
                {list("steps").map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </Reveal>
            <Reveal as="section">
              <h2 className="font-medium">{t("mistakes")}</h2>
              <ul className="mt-2 list-disc space-y-1.5 ps-5 text-secondary">
                {list("mistakes").map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </Reveal>
            <Reveal as="section">
              <h2 className="font-medium">{t("practice")}</h2>
              <ul className="mt-2 list-disc space-y-1.5 ps-5 text-secondary">
                {list("practice").map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <Link
                href="/playground"
                className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-accent"
              >
                {t("playground")}
                <ArrowRight className="size-4" />
              </Link>
            </Reveal>
          </div>
        </div>
        <Reveal
          as="aside"
          className="space-y-3 lg:sticky lg:top-6 lg:self-start"
        >
          <h2 className="font-medium">{t("example")}</h2>
          <p className="text-sm text-secondary">{examples(example.titleKey)}</p>
          <LessonMachine slug={example.slug} initial={lesson.input} />
          <OpenMachine
            machine={example.machine}
            name={examples(example.titleKey)}
            input={lesson.input}
            variant="default"
            size="sm"
          >
            {t("open")}
          </OpenMachine>
        </Reveal>
      </article>
      <Reveal
        as="nav"
        className="mt-12 flex flex-wrap justify-between gap-4 border-t pt-6 text-sm"
      >
        {previous ? (
          <Link
            href={`/learn/${previous.slug}`}
            className="inline-flex items-center gap-1.5 text-secondary hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            {t(`items.${previous.slug}.title`)}
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link
            href={`/learn/${next.slug}`}
            className="inline-flex items-center gap-1.5 text-secondary hover:text-foreground"
          >
            {t(`items.${next.slug}.title`)}
            <ArrowRight className="size-4" />
          </Link>
        )}
      </Reveal>
    </PageShell>
  )
}
