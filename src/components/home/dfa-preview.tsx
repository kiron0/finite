"use client"

import { Button } from "@/components/ui/button"
import { endsInOne } from "@/data/examples/dfa"
import { simulate } from "@/lib/automata/engine/simulate"
import { cn } from "@/lib/utils"
import { ArrowLeft, ArrowRight } from "lucide-react"
import { useTranslations } from "next-intl"
import { useId, useMemo, useState } from "react"

const examples = ["101", "10"] as const

const edges = [
  {
    id: "q0-0",
    path: "M 121 87 C 87 26, 181 24, 149 87",
    label: "0",
    x: 135,
    y: 34,
  },
  {
    id: "q0-1",
    path: "M 164 103 Q 230 62, 295 103",
    label: "1",
    x: 230,
    y: 80,
  },
  {
    id: "q1-0",
    path: "M 296 126 Q 230 167, 165 126",
    label: "0",
    x: 230,
    y: 164,
  },
  {
    id: "q1-1",
    path: "M 311 87 C 277 26, 371 24, 339 87",
    label: "1",
    x: 325,
    y: 34,
  },
]

function StateDiagram({
  activeState,
  activeEdge,
}: {
  activeState?: string
  activeEdge?: string
}) {
  const id = useId()
  return (
    <svg
      aria-hidden="true"
      className="block h-auto w-full text-secondary"
      viewBox="0 0 460 194"
    >
      <defs>
        <marker
          id={`${id}-arrow`}
          viewBox="0 0 10 10"
          refX="8.5"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 0 L 10 5 L 0 10 z" className="fill-secondary" />
        </marker>
        <marker
          id={`${id}-active`}
          viewBox="0 0 10 10"
          refX="8.5"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 0 L 10 5 L 0 10 z" className="fill-accent" />
        </marker>
      </defs>

      <path
        d="M 64 114 H 103"
        className="stroke-secondary"
        strokeWidth="1.5"
        markerEnd={`url(#${id}-arrow)`}
      />
      {edges.map(({ id: edge, path, label, x, y }) => {
        const active = activeEdge === edge
        return (
          <g key={edge} className={active ? "text-accent" : "text-secondary"}>
            <path
              d={path}
              fill="none"
              stroke="currentColor"
              strokeWidth={active ? 3 : 1.5}
              markerEnd={`url(#${id}-${active ? "active" : "arrow"})`}
            />
            <text
              x={x}
              y={y}
              fill="currentColor"
              textAnchor="middle"
              className="font-mono text-base"
            >
              {label}
            </text>
          </g>
        )
      })}

      {endsInOne.states.map((state, index) => {
        const x = index === 0 ? 135 : 325
        const active = activeState === state.id
        return (
          <g
            key={state.id}
            className={active ? "text-accent" : "text-secondary"}
          >
            {active && (
              <circle
                cx={x}
                cy="114"
                r="37"
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.45"
              />
            )}
            <circle
              cx={x}
              cy="114"
              r="30"
              className={active ? "fill-accent/8" : "fill-background"}
              stroke="currentColor"
              strokeWidth={active ? 2.4 : 1.5}
            />
            {state.isAccepting && (
              <circle
                cx={x}
                cy="114"
                r="24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.2"
              />
            )}
            <text
              x={x}
              y="120"
              textAnchor="middle"
              className="fill-foreground font-mono text-xl"
            >
              {state.label}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

export function DfaPreview() {
  const t = useTranslations("simulator")
  const headingId = useId()
  const [input, setInput] = useState<(typeof examples)[number]>(examples[0])
  const [position, setPosition] = useState(1)
  const result = useMemo(() => simulate(endsInOne, input), [input])
  const step = result.steps[position]
  const activeState = step?.currentStates[0]
  const stateLabel =
    endsInOne.states.find((state) => state.id === activeState)?.label ?? "∅"
  const last = result.steps.length - 1
  const next = step?.remainingInput[0]

  return (
    <section
      className="min-w-0 overflow-hidden rounded-xl border border-border bg-surface"
      aria-labelledby={headingId}
    >
      <div className="flex items-center gap-3 border-b border-border px-4 py-3 sm:px-5">
        <span className="shrink-0 font-mono text-[0.6875rem] tracking-wide text-secondary">
          DFA
        </span>
        <span aria-hidden="true" className="h-4 w-px shrink-0 bg-border" />
        <h2 id={headingId} className="text-sm leading-snug font-medium">
          {t("example")}
        </h2>
      </div>

      <div className="bg-background px-2 py-2 sm:px-4 sm:py-3">
        <StateDiagram
          activeState={activeState}
          activeEdge={step?.transitionIds[0]}
        />
      </div>

      <div
        className="grid gap-3 border-t border-border px-4 py-3 sm:grid-cols-2 sm:gap-4 sm:px-5"
        aria-live="polite"
        aria-atomic="true"
      >
        <div>
          <p className="text-xs text-secondary">{t("now")}</p>
          <p className="mt-1 text-sm font-medium">
            {t("active", { states: stateLabel })}
          </p>
        </div>
        <div>
          <p className="text-xs text-secondary">
            {t(next === undefined ? "result" : "nextUp")}
          </p>
          <p
            className={cn(
              "mt-1 text-sm font-medium",
              next === undefined &&
                (result.accepted ? "text-accent" : "text-danger"),
            )}
          >
            {next === undefined
              ? t(result.accepted ? "accepted" : "rejected")
              : t("readNext", { symbol: next })}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-4 py-3 sm:px-5">
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="group"
          aria-label={t("input")}
        >
          {examples.map((example) => (
            <Button
              key={example}
              type="button"
              variant="ghost"
              aria-pressed={input === example}
              onClick={() => {
                setInput(example)
                setPosition(0)
              }}
              className={cn(
                "min-h-9 min-w-9 border border-transparent px-2 font-mono dark:hover:bg-muted",
                input === example && "border-border bg-muted",
              )}
            >
              {example}
            </Button>
          ))}
        </div>
        <div
          className="flex items-center gap-1.5"
          role="group"
          aria-label={t("controls")}
        >
          <span className="me-1 text-xs text-secondary tabular-nums">
            {t("trace", { position, total: last })}
          </span>
          <Button
            type="button"
            aria-label={t("previous")}
            disabled={position <= 0}
            onClick={() => setPosition((value) => Math.max(0, value - 1))}
            className="min-h-9 min-w-9 px-0"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
          </Button>
          <Button
            type="button"
            aria-label={t("next")}
            disabled={position >= last}
            onClick={() => setPosition((value) => Math.min(last, value + 1))}
            className="min-h-9 min-w-9 px-0"
          >
            <ArrowRight aria-hidden="true" className="size-4" />
          </Button>
        </div>
      </div>
    </section>
  )
}
