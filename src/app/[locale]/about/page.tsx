import { JsonLd } from "@/components/common/json-ld"
import { PageShell } from "@/components/common/page-shell"
import { Reveal } from "@/components/common/reveal"
import { Config, siteUrl } from "@/config"
import { pageMetadata } from "@/config/metadata"
import { getTranslations, setRequestLocale } from "next-intl/server"

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "about" })
  return pageMetadata(locale, "/about", t("title"), t("description"))
}

export default async function Page({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations({ locale, namespace: "about" })
  return (
    <PageShell title={t("title")} description={t("description")}>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: Config.title,
          url: `${siteUrl()}/${locale}`,
          applicationCategory: "EducationalApplication",
          operatingSystem: "Any",
          inLanguage: ["en", "bn"],
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          author: {
            "@type": "Person",
            name: Config.author.name,
            url: Config.author.url,
          },
        }}
      />
      <div className="grid max-w-3xl gap-8">
        <Reveal as="section">
          <h2 className="font-medium">{t("featuresTitle")}</h2>
          <ul className="mt-2 list-disc space-y-1.5 ps-5 text-secondary">
            {(t.raw("features") as string[]).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </Reveal>
        <Reveal as="section">
          <h2 className="font-medium">{t("privacyTitle")}</h2>
          <p className="mt-2 leading-relaxed text-secondary">{t("privacy")}</p>
        </Reveal>
        <Reveal className="text-sm text-secondary">
          {t("author", { name: Config.author.name })}{" "}
          <a
            href={Config.social.github}
            className="text-accent underline underline-offset-4"
          >
            {t("source")}
          </a>
        </Reveal>
      </div>
    </PageShell>
  )
}
