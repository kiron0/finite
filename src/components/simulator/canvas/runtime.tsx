"use client"

import { Button } from "@/components/ui/button"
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
    const observer = new ResizeObserver(([entry]) =>
      setCompact(entry.contentRect.width < 520),
    )
    observer.observe(container.current!)
    return () => observer.disconnect()
  }, [])
  const [overview, setOverview] = useState(false)
  const longPath = position > (compact ? 3 : 5)
  // Bound the overview by the number of visits, including parallel branches.
  const canExpand =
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
  return (
    <div ref={container} className="relative h-full">
      <Canvas
        machine={graph}
        active={active}
        traversed={traversed}
        preview={preview}
      />
      <div className="absolute inset-x-4 top-2 flex items-center justify-between gap-2">
        {start > 0 && (
          <p className="text-xs text-secondary">
            {t("window", { start, end: position })}
          </p>
        )}
        {canExpand && (
          <Button
            className="ms-auto text-xs"
            size="sm"
            onClick={() => setOverview(!expanded)}
          >
            {t(expanded ? "recent" : "overview")}
          </Button>
        )}
      </div>
    </div>
  )
}
