"use client"

import { Button } from "@/components/ui/button"
import { useMachineStore } from "@/stores/machine-store"
import { X } from "lucide-react"
import { useTranslations } from "next-intl"
import { useMemo } from "react"

export function TransitionTable({ active }: { active: string[] }) {
  const t = useTranslations("editor")
  const machine = useMachineStore((state) => state.machine)
  const edit = useMachineStore((state) => state.edit)
  const labels = useMemo(
    () => new Map(machine.states.map((state) => [state.id, state.label])),
    [machine.states],
  )
  const current = useMemo(() => new Set(active), [active])
  if (!machine.transitions.length)
    return <p className="p-4 text-sm text-secondary">{t("noTransitions")}</p>
  return (
    <div className="max-h-80 overflow-auto">
      <table className="w-full text-left text-sm">
        <caption className="sr-only">{t("transitions")}</caption>
        <thead className="sticky top-0 bg-surface">
          <tr className="border-b border-border">
            <th scope="col" className="px-3 py-2 font-medium">
              {t("source")}
            </th>
            <th scope="col" className="px-3 py-2 font-medium">
              {t("symbol")}
            </th>
            <th scope="col" className="px-3 py-2 font-medium">
              {t("destination")}
            </th>
            <th scope="col" className="px-3 py-2">
              <span className="sr-only">{t("actions")}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {machine.transitions.map((edge) => (
            <tr
              key={edge.id}
              className={
                current.has(edge.id)
                  ? "border-b border-border bg-muted font-semibold text-accent"
                  : "border-b border-border"
              }
            >
              <td className="px-3 py-1 break-all">{labels.get(edge.from)}</td>
              <td className="px-3 py-1 break-all">{edge.symbol ?? "ε"}</td>
              <td className="px-3 py-1 break-all">{labels.get(edge.to)}</td>
              <td className="px-3 py-1 text-right">
                <Button
                  type="button"
                  className="min-h-8 px-2"
                  aria-label={t("removeTransition", {
                    source: labels.get(edge.from) ?? edge.from,
                    symbol: edge.symbol ?? "ε",
                    destination: labels.get(edge.to) ?? edge.to,
                  })}
                  onClick={() =>
                    edit((previous) => ({
                      ...previous,
                      transitions: previous.transitions.filter(
                        (item) => item.id !== edge.id,
                      ),
                    }))
                  }
                >
                  <X aria-hidden="true" />
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
