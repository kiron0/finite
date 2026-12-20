"use client"

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { runtimeGraph } from "@/lib/automata/engine/runtime-graph"
import type { Automaton } from "@/types/automata"
import type { SimulationResult } from "@/types/simulation"
import { useTranslations } from "next-intl"
import { useEffect, useMemo, useRef, useState } from "react"
import { Canvas } from "."

export function RuntimeCanvas({
  machine,
  result,
  position,
  preview = false,
}: {
  machine: Automaton
  result: SimulationResult
  position: number
  preview?: boolean
}) {
  const container = useRef<HTMLDivElement>(null)
  const [compact, setCompact] = useState(false)
  useEffect(() => {
    const element = container.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) =>
      setCompact(entry.contentRect.width < 520),
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  const [overview, setOverview] = useState(false)
  const longPath = position > (compact ? 3 : 5)
  const canExpand =
    !preview &&
    longPath &&
    position < 120 &&
    result.steps
      .slice(0, position + 1)
      .reduce((sum, step) => sum + step.currentStates.length, 0) <= 120
  const expanded = overview && canExpand
  const t = useTranslations("simulator")
  const { graph, active, traversed, start } = useMemo(
    () => runtimeGraph(machine, result.steps, position, compact, expanded),
    [machine, result, position, compact, expanded],
  )
  const hasPathControls = start > 0 || canExpand
  return (
    <div ref={container} className="relative h-full">
      <Canvas
        machine={graph}
        active={active}
        traversed={traversed}
        preview={preview}
        hasPathControls={hasPathControls}
        animate
      />
      {hasPathControls && (
        <div className="workspace-path-tools pointer-events-none absolute top-3 right-3 flex items-center gap-2">
          {start > 0 && (
            <span className="rounded-md bg-surface/90 px-2 py-1 font-mono text-xs text-secondary tabular-nums backdrop-blur-sm max-[23rem]:px-1 max-[23rem]:text-[11px]">
              {t("window", { start, end: position })}
            </span>
          )}
          {canExpand && (
            <ToggleGroup
              aria-label={t("traceView")}
              className="pointer-events-auto"
              value={expanded ? "overview" : "recent"}
              onValueChange={(value) => setOverview(value === "overview")}
            >
              <ToggleGroupItem value="recent">{t("recent")}</ToggleGroupItem>
              <ToggleGroupItem value="overview">
                {t("overview")}
              </ToggleGroupItem>
            </ToggleGroup>
          )}
        </div>
      )}
    </div>
  )
}
