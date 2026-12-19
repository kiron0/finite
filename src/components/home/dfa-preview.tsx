"use client"

import { Legend } from "@/components/common/legend"
import { Button } from "@/components/ui/button"
import { endsInOne } from "@/data/examples/dfa"
import { simulate } from "@/lib/automata/engine/simulate"
import { cn } from "@/lib/utils"
import { ArrowLeft, ArrowRight, Pause, Play, RotateCcw } from "lucide-react"
import { useTranslations } from "next-intl"
import { useEffect, useId, useMemo, useState } from "react"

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
    y: 72,
  },
  {
    id: "q1-0",
    path: "M 296 126 Q 230 167, 165 126",
    label: "0",
    x: 230,
    y: 174,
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
      className="block w-full max-w-[40rem] text-secondary"
      viewBox="32 0 396 194"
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
              pathLength={1}
              className={active ? "transition-path" : undefined}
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
              className="font-mono text-base font-medium"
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
                strokeOpacity="0.24"
                strokeWidth="5"
              />
            )}
            <circle
              cx={x}
              cy="114"
              r="30"
              className={active ? "fill-accent" : "fill-surface"}
              stroke="currentColor"
              strokeWidth={active ? 2.4 : 1.5}
            />
            {state.isAccepting && (
              <circle
                cx={x}
                cy="114"
                r="24"
                fill="none"
                stroke={active ? "var(--background)" : "currentColor"}
                strokeWidth="1.2"
              />
            )}
            <text
              x={x}
              y="120"
              textAnchor="middle"
              className={cn(
                "font-book text-2xl",
                active ? "fill-background" : "fill-foreground",
              )}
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
  const lesson = useTranslations("home")
  const headingId = useId()
  const [input, setInput] = useState<(typeof examples)[number]>(examples[0])
  const [position, setPosition] = useState(1)
  const [playing, setPlaying] = useState(false)
  const result = useMemo(() => simulate(endsInOne, input), [input])
  const step = result.steps[position]
  const activeState = step.currentStates[0]
  const label = (id: string) =>
    endsInOne.states.find((state) => state.id === id)?.label ?? "∅"
  const last = result.steps.length - 1
  const done = position === last
  const action = done ? "replay" : playing ? "pause" : "play"

  useEffect(() => {
    if (!playing || done) return
    const timer = window.setTimeout(() => {
      setPosition(position + 1)
      if (position + 1 === last) setPlaying(false)
    }, 1400)
    return () => window.clearTimeout(timer)
  }, [playing, position, last, done])

  function seek(index: number) {
    setPlaying(false)
    setPosition(index)
  }

  return (
    <section
      className="sheet grid overflow-hidden lg:grid-cols-[1fr_23rem]"
      aria-labelledby={headingId}
    >
      <div className="flex min-w-0 flex-col">
        <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-6 sm:py-4">
          <h2 id={headingId} className="font-semibold sm:text-lg">
            {t("example")}
          </h2>
          <span className="font-mono text-sm text-secondary">DFA</span>
        </div>
        <div className="graph-paper grid flex-1 place-items-center py-2">
          <p className="sr-only">{t("diagramDescription")}</p>
          <StateDiagram
            activeState={activeState}
            activeEdge={step.transitionIds[0]}
          />
        </div>
        <div className="flex justify-center border-t border-border px-3 py-3 sm:py-4">
          <Legend />
        </div>
      </div>

      <div className="flex flex-col gap-3 border-t border-border p-4 sm:gap-5 sm:p-8 lg:border-t-0 lg:border-l">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-medium">{t("input")}</h3>
          <div
            className="flex rounded-lg bg-muted p-1"
            role="group"
            aria-label={t("input")}
          >
            {examples.map((example) => (
              <Button
                key={example}
                variant="ghost"
                aria-pressed={input === example}
                onClick={() => {
                  setInput(example)
                  seek(0)
                }}
                className="h-9 px-3 font-mono aria-pressed:bg-surface aria-pressed:text-accent aria-pressed:shadow-sm"
              >
                {example}
              </Button>
            ))}
          </div>
        </div>
        <ol
          aria-label={t("input")}
          className="flex gap-2 font-mono text-xl sm:text-2xl"
        >
          {Array.from(input, (symbol, index) => (
            <li
              key={index}
              aria-current={position === index + 1 ? "step" : undefined}
              className={cn(
                "grid size-10 place-items-center rounded-md border border-border transition-colors sm:size-12",
                index < position && "bg-muted text-secondary",
                position === index + 1 &&
                  "border-accent bg-highlight font-semibold text-accent",
              )}
            >
              {symbol}
            </li>
          ))}
        </ol>
        <div
          aria-live="polite"
          aria-atomic="true"
          className="min-h-28 flex-1 border-t border-border pt-3 sm:min-h-32 sm:pt-5"
        >
          <p className="text-sm text-secondary tabular-nums">
            {t("trace", { position, total: last })}
          </p>
          <p
            className={cn(
              "mt-2 text-lg font-semibold text-accent",
              done && !result.accepted && "text-danger",
            )}
          >
            {done
              ? t(result.accepted ? "accepted" : "rejected")
              : lesson("current", { state: label(activeState) })}
          </p>
          <p className="mt-1 text-sm leading-relaxed text-secondary sm:text-base">
            {done
              ? lesson(result.accepted ? "yes" : "no")
              : position === 0
                ? lesson("begin")
                : lesson("transition", {
                    next: step.remainingInput[0],
                    symbol: step.symbol ?? "ε",
                    from: label(step.previousStates[0]),
                    to: label(activeState),
                  })}
          </p>
        </div>
        <div role="group" aria-label={t("controls")} className="flex gap-2">
          <Button
            size="icon-lg"
            aria-label={t("restart")}
            disabled={position === 0 && !playing}
            onClick={() => seek(0)}
          >
            <RotateCcw />
          </Button>
          <Button
            size="icon-lg"
            aria-label={t("previous")}
            disabled={position === 0}
            onClick={() => seek(position - 1)}
          >
            <ArrowLeft />
          </Button>
          <Button
            variant="default"
            className="min-w-0 flex-1"
            onClick={() => {
              if (done) setPosition(0)
              setPlaying(!playing)
            }}
          >
            {playing ? <Pause /> : <Play />}
            {lesson(action)}
          </Button>
          <Button
            size="icon-lg"
            aria-label={t("next")}
            disabled={done}
            onClick={() => seek(position + 1)}
          >
            <ArrowRight />
          </Button>
        </div>
      </div>
    </section>
  )
}
