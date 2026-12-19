import { MathExpression } from "@/components/common/math"
import { Simulator } from "@/components/simulator"
import { getTranslations, setRequestLocale } from "next-intl/server"

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations("simulator")
  return (
    <main className="mx-auto max-w-6xl px-4 pt-10 pb-16 sm:px-8">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
        {t("title")}
      </h1>
      <p className="mt-2 max-w-xl text-secondary">{t("description")}</p>
      <Simulator />
      <section className="mt-7 border-t border-border pt-4">
        <h2 className="font-medium">{t("formal")}</h2>
        <MathExpression source={String.raw`M = (Q, \Sigma, \delta, q_0, F)`} />
      </section>
    </main>
  )
}
