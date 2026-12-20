"use client"

import { ArrowRight } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { useKeptState } from "@/hooks/use-kept-state"
import { Link } from "@/i18n/navigation"
import { useTranslations } from "next-intl"

type Sample = { input: string; accepted: boolean }

export function Practice({ samples }: { samples: Sample[] }) {
  const t = useTranslations("home")
  const simulator = useTranslations("simulator")
  const [selected, setSelected] = useKeptState<string[]>(
    "home.practice.answers",
    [],
  )
  const [checked, setChecked] = useKeptState("home.practice.checked", false)
  const correct = samples.filter(
    ({ input, accepted }) => selected.includes(input) === accepted,
  ).length

  return (
    <form
      className="min-w-0"
      onSubmit={(event) => {
        event.preventDefault()
        if (checked) setSelected([])
        setChecked(!checked)
      }}
    >
      <fieldset aria-labelledby="practice-title" className="divide-y border-y">
        {samples.map(({ input, accepted }) => (
          <label
            key={input}
            className="flex min-h-14 cursor-pointer items-center gap-3 py-2"
          >
            <Checkbox
              checked={selected.includes(input)}
              onCheckedChange={(value) => {
                setChecked(false)
                setSelected((prev) =>
                  value
                    ? [...prev, input]
                    : prev.filter((word) => word !== input),
                )
              }}
              aria-label={input || t("empty")}
              className="size-5 shadow-none"
            />
            <span className="font-mono tabular-nums">{input || "ε"}</span>
            {checked && (
              <span className="ms-auto flex flex-wrap justify-end gap-x-3 text-sm">
                <span className="text-secondary">
                  {t("count", { count: input.split("0").length - 1 })}
                </span>
                <span className={accepted ? "text-accent" : "text-secondary"}>
                  {simulator(accepted ? "accepted" : "rejected")}
                </span>
              </span>
            )}
          </label>
        ))}
      </fieldset>
      <div aria-live="polite">
        {checked && (
          <div className="mt-4 space-y-1 text-sm">
            <p className="font-medium">
              {t("score", { correct, total: samples.length })}
            </p>
            <p className="leading-6 text-secondary">{t("why")}</p>
          </div>
        )}
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
        <Button type="submit" variant="default" className="h-11">
          {t(checked ? "retry" : "check")}
        </Button>
        <Link
          href="/playground"
          className="inline-flex min-h-11 items-center gap-2 text-sm font-medium hover:text-accent"
        >
          {t("morePractice")}
          <ArrowRight className="size-4" />
        </Link>
      </div>
    </form>
  )
}
