"use client"

import { analyze, LimitError } from "@/lib/automata/algorithms"
import { cn } from "@/lib/utils"
import type { Automaton } from "@/types/automata"
import { useTranslations } from "next-intl"
import { useMemo } from "react"

export function Analysis({ machine }: { machine: Automaton }) {
  const t = useTranslations("analysis")
  const report = useMemo(() => {
    try {
      return analyze(machine)
    } catch (error) {
      if (error instanceof LimitError) return null
      throw error
    }
  }, [machine])
  const labels = new Map(machine.states.map((state) => [state.id, state.label]))
  const names = (ids: string[]) =>
    ids.length ? ids.map((id) => labels.get(id) ?? id).join(", ") : "∅"
  if (!report) return <p className="text-sm text-secondary">{t("limit")}</p>
  const rows: [string, string, boolean?][] = [
    [
      t("language"),
      report.empty ? t("empty") : report.infinite ? t("infinite") : t("finite"),
    ],
    [
      t("shortest"),
      report.shortest === null
        ? "—"
        : report.shortest.length
          ? report.shortest.join(
              machine.alphabet.some((s) => [...s].length > 1) ? " " : "",
            )
          : "ε",
    ],
    [t("reachable"), names(report.reachable)],
    [
      t("unreachable"),
      names(report.unreachable),
      report.unreachable.length > 0,
    ],
    [
      t("nonproductive"),
      names(report.nonproductive),
      report.nonproductive.length > 0,
    ],
    [t("sinks"), names(report.sinks)],
    [t("isolated"), names(report.isolated), report.isolated.length > 0],
    [
      t("components"),
      report.components.length
        ? report.components.map((c) => `{${names(c)}}`).join(" ")
        : "∅",
    ],
    [t("epsilonCycle"), report.epsilonCycle ? t("yes") : t("no")],
  ]
  return (
    <dl className="grid gap-1.5 text-sm">
      {rows.map(([name, value, warn]) => (
        <div key={name} className="grid grid-cols-[8.5rem_minmax(0,1fr)] gap-2">
          <dt className="text-secondary">{name}</dt>
          <dd
            className={cn(
              "font-mono break-words",
              warn && "text-amber-700 dark:text-amber-300",
            )}
          >
            {value}
          </dd>
        </div>
      ))}
    </dl>
  )
}
