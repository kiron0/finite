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
    return <p className="text-sm text-secondary">{t("noTransitions")}</p>
  return (
    <div className="max-h-80 overflow-auto rounded-lg border bg-surface">
      <table className="w-full text-left text-sm">
        <caption className="sr-only">{t("transitions")}</caption>
        <thead className="sticky top-0 bg-surface text-xs">
          <tr className="border-b">
            <th scope="col" className="px-3 py-2 font-medium">
              {t("source")}
            </th>
            <th scope="col" className="px-3 py-2 font-medium">
              {t("symbol")}
            </th>
            <th scope="col" className="px-3 py-2 font-medium">
              {t("destination")}
            </th>
            <th scope="col" className="w-8 px-1 py-2">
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
                  ? "border-b bg-highlight font-mono text-accent last:border-b-0"
                  : "border-b font-mono last:border-b-0"
              }
            >
              <td className="px-3 py-1.5 break-all">{labels.get(edge.from)}</td>
              <td className="px-3 py-1.5 break-all">{edge.symbol ?? "ε"}</td>
              <td className="px-3 py-1.5 break-all">{labels.get(edge.to)}</td>
              <td className="px-1 py-1 text-right">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  className="text-secondary hover:text-danger"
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
