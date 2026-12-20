import { Simulator } from "@/components/simulator"
import { pageMetadata } from "@/config/metadata"
import { getTranslations } from "next-intl/server"

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "simulator" })
  return pageMetadata(locale, "/simulator", t("title"), t("description"))
}

export default function Page() {
  return <Simulator />
}
