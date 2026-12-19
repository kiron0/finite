import { Simulator } from "@/components/simulator"
import { pageMetadata } from "@/config/metadata"
import { routing } from "@/i18n/routing"
import type { MachineType } from "@/types/automata"
import { getTranslations, setRequestLocale } from "next-intl/server"
import { notFound } from "next/navigation"

const types = ["dfa", "nfa", "epsilon-nfa"] as const
type Props = { params: Promise<{ locale: string; type: string }> }

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    types.map((type) => ({ locale, type })),
  )
}

export async function generateMetadata({ params }: Props) {
  const { locale, type } = await params
  if (!types.includes(type as MachineType)) notFound()
  const t = await getTranslations({ locale, namespace: "simulator" })
  const name = type === "epsilon-nfa" ? "ε-NFA" : type.toUpperCase()
  return pageMetadata(
    locale,
    `/simulator/${type}`,
    `${name} ${t("title")}`,
    t("description"),
  )
}

export default async function Page({ params }: Props) {
  const { locale, type } = await params
  if (!types.includes(type as MachineType)) notFound()
  setRequestLocale(locale)
  return <Simulator type={type as MachineType} />
}
