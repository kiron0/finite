import { Button } from "@/components/ui/button"
import { Link } from "@/i18n/navigation"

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
    <main className="mx-auto max-w-6xl px-4 py-16 sm:px-8 sm:py-24">
      <h1 className="max-w-3xl text-4xl leading-tight font-semibold tracking-tight sm:text-6xl">
        {title}
      </h1>
      <p className="mt-5 max-w-xl text-base leading-relaxed text-secondary sm:text-lg">
        {description}
      </p>
      <Button asChild className="mt-6">
        <Link href="/simulator">{action}</Link>
      </Button>
    </main>
  )
}
