"use client"

import { Button } from "@/components/ui/button"
import { computationTree } from "@/lib/automata/engine/computation-tree"
import { tokenize } from "@/lib/automata/engine/tokenize"
import { cn } from "@/lib/utils"
import type { Automaton } from "@/types/automata"
import type { SimulationResult } from "@/types/simulation"
import { useTranslations } from "next-intl"
import { useMemo } from "react"

export function TracePanel({
  machine,
  input,
  tokenMode,
  result,
  position,
  onSeek,
}: {
  machine: Automaton
  input: string
  tokenMode: boolean
  result: SimulationResult
  position: number
  onSeek: (position: number) => void
}) {
  const t = useTranslations("trace")
  const tokens = useMemo(
    () => tokenize(input, tokenMode ? "token" : "character"),
    [input, tokenMode],
  )
  const labels = useMemo(
    () => new Map(machine.states.map((state) => [state.id, state.label])),
    [machine.states],
  )
  const step = result.steps[position]
  const positionStart = Math.max(0, (step?.inputPosition ?? 0) - 10)
  const positionEnd = Math.min(tokens.length, positionStart + 28)
  const rowStart = Math.max(
    0,
    Math.min(position - 10, result.steps.length - 22),
  )
  const visibleRows = result.steps.slice(rowStart, rowStart + 22)
  const tree = useMemo(
    () =>
      machine.type === "dfa" || !result.steps.length
        ? null
        : computationTree(machine, tokens),
    [machine, result.steps.length, tokens],
  )
  const names = (ids: string[]) =>
    ids.map((id) => labels.get(id) ?? id).join(", ") || "∅"

  if (!step) return null
  return (
    <div className="mt-4 space-y-3">
      <section aria-label={t("tape")} className="border-t border-border pt-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-medium">{t("tape")}</h3>
          <p className="text-xs text-secondary">
            {t("readOf", { count: step.inputPosition, total: tokens.length })}
          </p>
        </div>
        <ol className="mt-2 flex flex-wrap items-center gap-1.5 font-mono">
          {positionStart > 0 && <li aria-hidden="true">…</li>}
          {!tokens.length && (
            <li
              className="rounded-md border border-border px-2"
              aria-label={t("empty")}
            >
              ε
            </li>
          )}
          {tokens.slice(positionStart, positionEnd).map((symbol, index) => {
            const pos = positionStart + index
            const next = pos === step.inputPosition
            return (
              <li
                key={pos}
                aria-current={next ? "step" : undefined}
                aria-label={t(
                  next
                    ? "nextToken"
                    : pos < step.inputPosition
                      ? "readToken"
                      : "waitingToken",
                  { symbol },
                )}
                className={cn(
                  "max-w-full rounded-md border border-border px-2 py-1 text-sm break-all",
                  next && "border-accent font-semibold text-accent",
                  pos < step.inputPosition && "bg-muted text-secondary",
                )}
              >
                {symbol}
              </li>
            )
          })}
          {positionEnd < tokens.length && <li aria-hidden="true">…</li>}
        </ol>
      </section>
      <details className="border-t border-border">
        <summary className="cursor-pointer py-3 text-sm font-medium">
          {t("history")}
        </summary>
        <div className="overflow-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border text-secondary">
                <th className="py-2 pr-3">{t("step")}</th>
                <th className="py-2 pr-3">{t("symbol")}</th>
                <th className="py-2">{t("states")}</th>
              </tr>
            </thead>
            <tbody>
              {visibleRows.map((entry) => (
                <tr
                  key={entry.index}
                  className={cn(
                    "border-b border-border",
                    entry.index === position && "bg-muted",
                  )}
                >
                  <td className="py-1 pr-3">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => onSeek(entry.index)}
                      aria-current={
                        entry.index === position ? "step" : undefined
                      }
                    >
                      {t("goTo", { number: entry.index })}
                    </Button>
                  </td>
                  <td className="py-1 pr-3 font-mono break-all">
                    {entry.symbol ?? "—"}
                  </td>
                  <td className="py-1 break-all">
                    {names(entry.currentStates)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {result.steps.length > visibleRows.length && (
          <p className="mt-2 text-xs text-secondary">{t("partialTrace")}</p>
        )}
      </details>
      {tree && (
        <details className="border-t border-border">
          <summary className="cursor-pointer py-3 text-sm font-medium">
            {t("tree")}
          </summary>
          <p className="pb-2 text-xs text-secondary">
            {t(tree.truncated ? "truncated" : "treeAbout")}
          </p>
          <ol className="max-h-56 space-y-1 overflow-auto text-sm">
            {tree.nodes.slice(0, 160).map((node, index) => (
              <li
                key={index}
                className="flex flex-wrap gap-x-2 gap-y-1 border-b border-border py-1"
                style={{ paddingInlineStart: Math.min(node.depth, 6) * 12 }}
              >
                <span className="font-mono text-xs text-secondary">
                  {index + 1}
                  {node.parent !== null ? ` ← ${node.parent + 1}` : ""}
                </span>
                <span className="break-all">
                  {labels.get(node.state) ?? node.state}
                </span>
                {node.parent !== null && (
                  <span className="font-mono text-secondary">
                    {node.symbol ?? "ε"}
                  </span>
                )}
                <span className="text-secondary">{t(node.status)}</span>
              </li>
            ))}
          </ol>
          {tree.nodes.length > 160 && (
            <p className="mt-2 text-xs text-secondary">{t("treePreview")}</p>
          )}
        </details>
      )}
    </div>
  )
}
