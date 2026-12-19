import { PageShell } from "@/components/common/page-shell"
import { Projects } from "@/components/projects"
import { pageMetadata } from "@/config/metadata"
import { getTranslations, setRequestLocale } from "next-intl/server"

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "projects" })
  return {
    ...(await pageMetadata(locale, "/projects", t("title"), t("description"))),
    robots: { index: false, follow: false },
  }
}

export default async function Page({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations({ locale, namespace: "projects" })
  return (
    <PageShell title={t("title")} description={t("description")}>
      <Projects />
    </PageShell>
  )
}
