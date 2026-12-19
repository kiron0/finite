import { ArrowRight, Circle } from "@/components/icons"
import { useTranslations } from "next-intl"

export function Legend() {
  const t = useTranslations("home")
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-secondary sm:gap-x-6 sm:text-sm [&_span]:inline-flex [&_span]:items-center [&_span]:gap-1 [&_svg]:size-4">
      <span>
        <ArrowRight aria-hidden="true" />
        {t("start")}
      </span>
      <span>
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <circle cx="12" cy="12" r="10" />
          <circle cx="12" cy="12" r="6" />
        </svg>
        {t("accept")}
      </span>
      <span>
        <Circle aria-hidden="true" className="fill-accent text-accent" />
        {t("active")}
      </span>
    </div>
  )
}
