import { PageShell } from "@/components/common/page-shell"
import { Playground } from "@/components/playground"
import { pageMetadata } from "@/config/metadata"
import { getTranslations, setRequestLocale } from "next-intl/server"

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "playground" })
  return pageMetadata(locale, "/playground", t("title"), t("description"))
}

export default async function Page({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations({ locale, namespace: "playground" })
  return (
    <PageShell title={t("title")} description={t("description")}>
      <Playground />
    </PageShell>
  )
}
