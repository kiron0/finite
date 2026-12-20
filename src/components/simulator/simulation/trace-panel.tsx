"use client"

import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { computationTree } from "@/lib/automata/engine/computation-tree"
import { tokenize } from "@/lib/automata/engine/tokenize"
import { cn } from "@/lib/utils"
import type { Automaton } from "@/types/automata"
import type { SimulationResult } from "@/types/simulation"
import { useTranslations } from "next-intl"
import { useMemo } from "react"
import { PanelSection } from "../panel"
import { ComputationTree } from "./computation-tree"

type Props = {
  machine: Automaton
  input: string
  tokenMode: boolean
  result: SimulationResult
  position: number
  onSeek: (position: number) => void
}

function useTokens(input: string, tokenMode: boolean) {
  return useMemo(
    () => tokenize(input, tokenMode ? "token" : "character"),
    [input, tokenMode],
  )
}

function useLabels(machine: Automaton) {
  return useMemo(
    () => new Map(machine.states.map((state) => [state.id, state.label])),
    [machine.states],
  )
}

export function TraceTape({
  input,
  tokenMode,
  result,
  position,
  onSeek,
}: Omit<Props, "machine">) {
  const t = useTranslations("trace")
  const tokens = useTokens(input, tokenMode)
  const step = result.steps[position]
  if (!step) return null
  const positionStart = Math.max(0, step.inputPosition - 10)
  const positionEnd = Math.min(tokens.length, positionStart + 28)
  const seekTo = (index: number) => {
    const target = result.steps.findIndex(
      (entry) => entry.inputPosition === index + 1,
    )
    if (target >= 0) onSeek(target)
  }
  return (
    <section aria-label={t("tape")} className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-xs font-medium text-secondary">{t("tape")}</h3>
        <p className="text-xs text-secondary tabular-nums">
          {t("readOf", { count: step.inputPosition, total: tokens.length })}
        </p>
      </div>
      <ol className="flex flex-wrap items-center gap-1 font-mono">
        {positionStart > 0 && (
          <li aria-hidden="true" className="px-1 text-secondary">
            …
          </li>
        )}
        {!tokens.length && (
          <li
            className="grid h-7 min-w-7 place-items-center rounded-md border bg-surface px-2 text-sm text-secondary"
            aria-label={t("empty")}
          >
            ε
          </li>
        )}
        {tokens.slice(positionStart, positionEnd).map((symbol, index) => {
          const pos = positionStart + index
          const next = pos === step.inputPosition
          const read = pos < step.inputPosition
          return (
            <li
              key={pos}
              aria-current={next ? "step" : undefined}
              className="max-w-full"
            >
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() => seekTo(pos)}
                aria-label={t(
                  next ? "nextToken" : read ? "readToken" : "waitingToken",
                  { symbol },
                )}
                className={cn(
                  "h-7 min-w-7 px-2 text-sm font-normal break-all whitespace-normal",
                  next &&
                    "border-accent bg-highlight font-semibold text-accent hover:border-accent",
                  read && "bg-muted text-secondary",
                )}
              >
                {symbol}
              </Button>
            </li>
          )
        })}
        {positionEnd < tokens.length && (
          <li aria-hidden="true" className="px-1 text-secondary">
            …
          </li>
        )}
      </ol>
    </section>
  )
}

export function TraceSections({
  machine,
  input,
  tokenMode,
  result,
  position,
  onSeek,
}: Props) {
  const t = useTranslations("trace")
  const tokens = useTokens(input, tokenMode)
  const labels = useLabels(machine)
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

  if (!result.steps[position]) return null
  return (
    <>
      <PanelSection title={t("history")}>
        <div className="overflow-hidden rounded-lg border bg-surface">
          <Table>
            <TableHeader className="text-xs">
              <TableRow className="border-b">
                <TableHead className="px-3 py-2">{t("step")}</TableHead>
                <TableHead className="px-3 py-2">{t("symbol")}</TableHead>
                <TableHead className="px-3 py-2">{t("states")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibleRows.map((entry) => {
                const current = entry.index === position
                return (
                  <TableRow
                    key={entry.index}
                    onClick={() => onSeek(entry.index)}
                    className={cn(
                      "cursor-pointer border-b transition-colors last:border-b-0 hover:bg-muted/60",
                      current && "bg-highlight text-accent hover:bg-highlight",
                    )}
                  >
                    <TableCell className="px-3 py-1.5">
                      <Button
                        type="button"
                        variant="link"
                        size="xs"
                        className="h-auto p-0 font-normal text-current tabular-nums"
                        onClick={(event) => {
                          event.stopPropagation()
                          onSeek(entry.index)
                        }}
                        aria-current={current ? "step" : undefined}
                        aria-label={t("goTo", { number: entry.index })}
                      >
                        {entry.index}
                      </Button>
                    </TableCell>
                    <TableCell className="px-3 py-1.5 font-mono break-all">
                      {entry.symbol ?? "—"}
                    </TableCell>
                    <TableCell className="px-3 py-1.5 font-mono break-all">
                      {names(entry.currentStates)}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
        {result.steps.length > visibleRows.length && (
          <p className="mt-2 text-xs text-secondary">{t("partialTrace")}</p>
        )}
      </PanelSection>
      {tree && (
        <PanelSection title={t("tree")}>
          <ComputationTree tree={tree} labels={labels} />
        </PanelSection>
      )}
    </>
  )
}
