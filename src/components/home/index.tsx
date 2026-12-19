import { Button } from "@/components/ui/button"
import { Link } from "@/i18n/navigation"
import { ArrowUpRight } from "lucide-react"
import { DfaPreview } from "./dfa-preview"

export function Home({
  title,
  description,
  action,
}: {
  title: string
  description: string
  action: string
}) {
  return (
    <main className="mx-auto grid max-w-6xl min-w-0 gap-7 px-4 py-8 sm:gap-10 sm:px-8 sm:py-16 lg:min-h-[min(44rem,calc(100svh-4rem))] lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-center lg:gap-12">
      <div className="min-w-0">
        <h1 className="max-w-[15ch] text-4xl leading-tight font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl">
          {title}
        </h1>
        <p className="mt-4 max-w-[44ch] text-base leading-relaxed text-pretty text-secondary sm:mt-5 sm:text-lg">
          {description}
        </p>
        <Button
          asChild
          variant="default"
          className="mt-5 min-h-11 gap-3 border-transparent bg-foreground px-4 text-background hover:border-transparent hover:bg-foreground/90 sm:mt-7"
        >
          <Link href="/simulator">
            {action}
            <ArrowUpRight aria-hidden="true" className="size-4" />
          </Link>
        </Button>
      </div>
      <DfaPreview />
    </main>
  )
}
