import { Home } from "@/components/home"
import { getTranslations, setRequestLocale } from "next-intl/server"

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations("home")
  return (
    <Home
      title={t("title")}
      description={t("description")}
      action={t("action")}
    />
  )
}
