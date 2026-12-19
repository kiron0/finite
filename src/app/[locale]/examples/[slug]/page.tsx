import { JsonLd } from "@/components/common/json-ld"
import { PageShell } from "@/components/common/page-shell"
import { ExampleDetail } from "@/components/examples/example-detail"
import { ArrowLeft } from "@/components/icons"
import { pageMetadata } from "@/config/metadata"
import { findExample, library } from "@/data/examples/library"
import { Link } from "@/i18n/navigation"
import { routing } from "@/i18n/routing"
import { getTranslations, setRequestLocale } from "next-intl/server"
import { notFound } from "next/navigation"

type Props = { params: Promise<{ locale: string; slug: string }> }

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    library.map((example) => ({ locale, slug: example.slug })),
  )
}

export async function generateMetadata({ params }: Props) {
  const { locale, slug } = await params
  const example = findExample(slug)
  if (!example) notFound()
  const t = await getTranslations({ locale, namespace: "examples" })
  return pageMetadata(
    locale,
    `/examples/${slug}`,
    t(example.titleKey),
    t(example.descriptionKey),
  )
}

export default async function Page({ params }: Props) {
  const { locale, slug } = await params
  setRequestLocale(locale)
  const example = findExample(slug)
  if (!example) notFound()
  const t = await getTranslations({ locale, namespace: "examples" })
  return (
    <PageShell
      title={t(example.titleKey)}
      description={t(example.descriptionKey)}
      actions={
        <Link
          href="/examples"
          className="inline-flex items-center gap-1.5 text-sm text-secondary hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          {t("back")}
        </Link>
      }
    >
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "LearningResource",
          name: t(example.titleKey),
          description: t(example.descriptionKey),
          inLanguage: locale,
          educationalLevel: example.difficulty,
          learningResourceType: "Interactive example",
          about: "Finite automata",
        }}
      />
      <ExampleDetail example={example} />
    </PageShell>
  )
}
