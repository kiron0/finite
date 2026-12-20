import { PageShell } from "@/components/common/page-shell"
import { Reveal } from "@/components/common/reveal"
import { pageMetadata } from "@/config/metadata"
import { lessons } from "@/data/lessons"
import { Link } from "@/i18n/navigation"
import { getTranslations, setRequestLocale } from "next-intl/server"

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "lessons" })
  return pageMetadata(locale, "/learn", t("title"), t("description"))
}

export default async function Page({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations({ locale, namespace: "lessons" })
  return (
    <PageShell title={t("title")} description={t("description")}>
      <ol className="grid gap-3 sm:grid-cols-2">
        {lessons.map((lesson, index) => (
          <Reveal as="li" key={lesson.slug}>
            <Link
              href={`/learn/${lesson.slug}`}
              className="flex h-full gap-4 rounded-xl border bg-surface p-4 transition-colors hover:border-input"
            >
              <span className="font-mono text-sm text-accent tabular-nums">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span>
                <span className="block font-medium">
                  {t(`items.${lesson.slug}.title`)}
                </span>
                <span className="mt-1 block text-sm text-secondary">
                  {t(`items.${lesson.slug}.summary`)}
                </span>
              </span>
            </Link>
          </Reveal>
        ))}
      </ol>
    </PageShell>
  )
}
