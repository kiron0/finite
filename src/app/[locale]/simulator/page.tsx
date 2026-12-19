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
    <main className="page-width pt-6 pb-12">
      <h1 className="font-book text-3xl font-medium tracking-tight sm:text-4xl">
        {t("title")}
      </h1>
      <p className="mt-1 text-sm text-secondary">{t("description")}</p>
      <Simulator />
      <section className="mt-6 flex flex-wrap items-center gap-x-6 border-t border-border pt-4 text-secondary">
        <h2 className="font-medium">{t("formal")}</h2>
        <MathExpression source={String.raw`M = (Q, \Sigma, \delta, q_0, F)`} />
      </section>
    </main>
  )
}
