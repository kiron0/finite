import { Brand } from "@/components/common/header"
import { Reveal } from "@/components/common/reveal"
import { Config } from "@/config"
import { Link } from "@/i18n/navigation"
import { useTranslations } from "next-intl"

const links = [
  ["/examples", "examples"],
  ["/learn", "learn"],
  ["/converter", "converter"],
  ["/playground", "playground"],
  ["/projects", "projects"],
  ["/about", "about"],
] as const

export function SiteFooter() {
  const t = useTranslations("header")
  return (
    <Reveal as="footer" className="mt-auto border-t">
      <div className="home-width flex flex-col gap-6 py-8 text-sm text-secondary sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Brand />
          <a
            href={Config.social.github}
            target="_blank"
            rel="noreferrer"
            className="transition-colors hover:text-foreground"
          >
            GitHub
          </a>
        </div>
        <nav
          aria-label={t("navigation")}
          className="flex flex-wrap gap-x-5 gap-y-2"
        >
          {links.map(([href, key]) => (
            <Link
              key={href}
              href={href}
              className="transition-colors hover:text-foreground"
            >
              {t(key)}
            </Link>
          ))}
        </nav>
      </div>
    </Reveal>
  )
}
