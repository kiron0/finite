import { PageShell } from "@/components/common/page-shell"
import { ArrowRight } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { Link } from "@/i18n/navigation"
import { useTranslations } from "next-intl"

export default function NotFound() {
  const t = useTranslations("notFound")
  return (
    <PageShell title={t("title")} description={t("description")}>
      <div className="flex flex-wrap gap-2">
        <Button variant="default" asChild>
          <Link href="/simulator">
            {t("simulator")}
            <ArrowRight />
          </Link>
        </Button>
        <Button asChild>
          <Link href="/">{t("home")}</Link>
        </Button>
      </div>
    </PageShell>
  )
}
