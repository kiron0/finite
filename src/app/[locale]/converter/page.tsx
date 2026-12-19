import { PageShell } from "@/components/common/page-shell"
import { Converter } from "@/components/converter"
import { pageMetadata } from "@/config/metadata"
import { getTranslations, setRequestLocale } from "next-intl/server"

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "converter" })
  return pageMetadata(locale, "/converter", t("title"), t("description"))
}

export default async function Page({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations({ locale, namespace: "converter" })
  return (
    <PageShell title={t("title")} description={t("description")}>
      <Converter />
    </PageShell>
  )
}
