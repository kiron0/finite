"use client"

import { Brand, Settings } from "@/components/common/header"
import { Legend } from "@/components/common/legend"
import { MathExpression } from "@/components/common/math"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { simulate } from "@/lib/automata/engine/simulate"
import { validateInput, validateMachine } from "@/lib/automata/validation"
import { previewRepair } from "@/lib/automata/validation/repair"
import { cn } from "@/lib/utils"
import { useMachineStore } from "@/stores/machine-store"
import type { Automaton } from "@/types/automata"
import {
  ArrowLeft,
  ArrowRight,
  PanelLeft,
  PanelRight,
  Pause,
  Play,
  Redo2,
  RotateCcw,
  Settings2,
  SkipForward,
  Undo2,
} from "lucide-react"
import { useTranslations } from "next-intl"
import { useId, useMemo, useState } from "react"
import { Canvas } from "./canvas"
import { RuntimeCanvas } from "./canvas/runtime"
import { Editor } from "./editor"
import { TransitionTable } from "./editor/transition-table"
import { Batch } from "./simulation/batch"
import { TracePanel } from "./simulation/trace-panel"
import { usePlayback } from "./simulation/use-playback"

const empty: string[] = []

export function Simulator() {
  const t = useTranslations("simulator")
  const diagnostic = useTranslations("validation")
  const id = useId()
  const machine = useMachineStore((state) => state.machine)
  const edit = useMachineStore((state) => state.edit)
  const [repair, setRepair] = useState<{
    source: Automaton
    result: Automaton
  } | null>(null)
  const input = useMachineStore((state) => state.input)
  const setInput = useMachineStore((state) => state.setInput)
  const revision = useMachineStore((state) => state.revision)
  const strict = useMachineStore((state) => state.strict)

  const move = useMachineStore((state) => state.move)
  const undo = useMachineStore((state) => state.undo)
  const redo = useMachineStore((state) => state.redo)
  const canUndo = useMachineStore((state) => state.past.length > 0)
  const canRedo = useMachineStore((state) => state.future.length > 0)
  const [path, setPath] = useState(true)
  const [left, setLeft] = useState(true)
  const [right, setRight] = useState(true)
  const [mobileEdit, setMobileEdit] = useState(false)
  const [tokenMode, setTokenMode] = useState(false)
  const mode = tokenMode ? "token" : "character"
  const report = useMemo(
    () => validateMachine(machine, { strict, tokenMode }),
    [machine, strict, tokenMode],
  )
  const result = useMemo(
    () => (report.isValid ? simulate(machine, input, { strict, mode }) : null),
    [machine, input, strict, mode, report.isValid],
  )
  const {
    position,
    playing,
    speed,
    setSpeed,
    seek: showStep,
    run,
    toggle,
    last,
  } = usePlayback(
    result,
    JSON.stringify([revision, mode, input, result?.steps.length]),
  )
  const step = result?.steps[position]
  const atEnd = position === last
  const active = step?.currentStates ?? empty
  const traversed = useMemo(
    () =>
      step ? [...step.transitionIds, ...step.epsilonTransitionIds] : empty,
    [step],
  )
  const labels = useMemo(
    () => new Map(machine.states.map((state) => [state.id, state.label])),
    [machine.states],
  )
  const issues = [...report.errors, ...report.warnings, ...report.information]
  const repairReady = repair?.source === machine ? repair.result : null

  const inputReport =
    result?.status === "invalid"
      ? validateInput(input, machine.alphabet, { mode })
      : null
  const announcement = !step
    ? t(result?.status === "limit-exceeded" ? "limit-exceeded" : "invalid")
    : atEnd
      ? t(
          result?.status === "limit-exceeded"
            ? "limit-exceeded"
            : result?.accepted
              ? "accepted"
              : "rejected",
        )
      : t(step.explanationKey)
  const nameStates = (ids: string[]) =>
    ids.map((id) => labels.get(id) ?? id).join(", ") || "∅"
  const nextSymbol = step?.remainingInput[0]
  const playedSymbol = step?.symbol

  return (
    <main
      className="workspace flex min-h-dvh flex-col lg:h-dvh lg:min-h-[32rem] lg:overflow-hidden"
      tabIndex={0}

      aria-label={t("title")}
      onKeyDown={(event) => {
        if (
          event.nativeEvent.isComposing ||
          (event.target instanceof HTMLElement &&
            event.target.closest(
              "input,textarea,select,button,[role=slider],[role=combobox],[contenteditable]",
            ))
        )
          return
        if (
          (event.ctrlKey || event.metaKey) &&
          event.key.toLowerCase() === "z"
        ) {
          event.preventDefault()
          if (event.shiftKey) redo()
          else undo()
        } else if (step && event.key === "ArrowLeft" && position > 0) {
          event.preventDefault()
          showStep(position - 1)
        } else if (step && event.key === "ArrowRight" && !atEnd) {
          event.preventDefault()
          showStep(position + 1)
        }
      }}
    >
      <header className="flex shrink-0 flex-wrap items-center gap-2 border-b px-3 py-2 lg:h-14 lg:flex-nowrap lg:px-4">
        <div className="flex flex-1 items-center gap-3">
          <h1 className="sr-only">{t("title")}</h1>
          <Brand />
          <Button
            size="icon-sm"
            variant="ghost"
            className="hidden lg:inline-flex"
            aria-label={t("left")}
            aria-expanded={left}
            title={t("left")}
            onClick={() => setLeft(!left)}
          >
            <PanelLeft />
          </Button>
        </div>
        <div className="order-last flex w-full items-center justify-between gap-2 lg:order-none lg:w-auto">
          <div role="group" aria-label={t("traceView")} className="segment">
            <button aria-pressed={!path} onClick={() => setPath(false)}>
              {t("machine")}
            </button>
            <button aria-pressed={path} onClick={() => setPath(true)}>
              {t("path")}
            </button>
          </div>
          <Button
            size="sm"
            className="lg:hidden"
            aria-expanded={mobileEdit}
            onClick={() => setMobileEdit(!mobileEdit)}
          >
            <Settings2 />
            {t("edit")}
          </Button>
        </div>
        <div className="flex items-center justify-end gap-1 lg:flex-1">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={t("undo")}
            title={t("undo")}
            disabled={!canUndo}
            onClick={undo}
          >
            <Undo2 />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={t("redo")}
            title={t("redo")}
            disabled={!canRedo}
            onClick={redo}
          >
            <Redo2 />
          </Button>
          <span className="mx-1 h-5 w-px bg-border" />
          <Settings />
          <Button
            size="icon-sm"
            variant="ghost"
            className="hidden lg:inline-flex"
            aria-label={t("right")}
            aria-expanded={right}
            title={t("right")}
            onClick={() => setRight(!right)}
          >
            <PanelRight />
          </Button>
        </div>
      </header>
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <aside
          className={cn(
            "w-full shrink-0 overflow-y-auto border-b lg:w-72 lg:border-r lg:border-b-0 xl:w-76",
            !mobileEdit && "max-lg:hidden",
            !left && "lg:hidden",
          )}
          aria-label={t("editMachine")}
        >
          <h2 className="border-b px-4 py-3 font-medium">{t("editMachine")}</h2>
          <Editor />
        </aside>
        <section
          className="flex min-w-0 flex-1 flex-col bg-surface"
          aria-label={t("diagram")}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 pt-4 text-xs text-secondary">
            <span>{path ? t("pathHint") : t("editHint")}</span>
            {step && (
              <span className="font-mono tabular-nums">
                {t("trace", { position, total: last })}
              </span>
            )}
          </div>
          <div className="h-[clamp(14rem,36dvh,28rem)] min-h-0 lg:h-auto lg:flex-1">
            {path ? (
              step && result ? (
                <RuntimeCanvas
                  machine={machine}
                  result={result}
                  position={position}
                />
              ) : (
                <div className="grid h-full place-items-center p-6 text-center text-secondary">
                  {announcement}
                </div>
              )
            ) : (
              <Canvas
                key={machine.id}
                machine={machine}
                active={active}
                traversed={traversed}
                onMove={move}
              />
            )}
          </div>
          <div className="flex justify-center pb-4">
            <Legend />
          </div>
          <section
            className="shrink-0 border-t bg-background p-4"
            aria-label={t("controls")}
          >
            <form
              onSubmit={(event) => {
                event.preventDefault()
                setPath(true)
                run()
              }}
              className="mx-auto max-w-2xl"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <Label htmlFor={`${id}-input`} className="font-medium">
                  {t("input")}
                </Label>
                <Label
                  htmlFor={`${id}-tokens`}
                  className="flex items-center gap-1.5 text-sm text-secondary"
                >
                  <Checkbox
                    id={`${id}-tokens`}
                    checked={tokenMode}
                    onCheckedChange={(value) => {
                      setTokenMode(value === true)
                      setPath(true)
                    }}
                  />
                  {t("tokenMode")}
                </Label>
              </div>
              <div className="mt-2 grid grid-cols-[minmax(0,1fr)_auto_auto] gap-2">
                <Input
                  id={`${id}-input`}
                  value={input}
                  onChange={(event) => {
                    setInput(event.currentTarget.value)
                    setPath(true)
                  }}
                  maxLength={10000}
                  autoComplete="off"
                  spellCheck={false}
                  className="block h-10 w-full min-w-0 bg-paper font-mono"
                />
                <Button
                  type="button"
                  aria-label={t("emptyInput")}
                  onClick={() => {
                    setInput("")
                    setPath(true)
                  }}
                >
                  ε
                </Button>
                <Button type="submit" variant="default" disabled={!step}>
                  {t("run")}
                </Button>
              </div>
              <p className="mt-2 text-sm break-words text-secondary">
                {t("symbols", {
                  symbols: machine.alphabet.join(", ") || "∅",
                })}
              </p>
              {inputReport?.errors[0] && (
                <p className="mt-2 text-sm text-danger">
                  {diagnostic(
                    inputReport.errors[0].messageKey,
                    inputReport.errors[0].params ?? {},
                  )}
                </p>
              )}
              <div className="mt-3 flex flex-wrap items-center gap-1 sm:gap-2">
                <Button
                  type="button"
                  size="icon"
                  disabled={!step || position === 0}
                  onClick={() => showStep(position - 1)}
                  aria-label={t("previous")}
                >
                  <ArrowLeft size={16} aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  size="icon"
                  disabled={!last}
                  onClick={() => {
                    setPath(true)
                    toggle()
                  }}
                  aria-label={playing && !atEnd ? t("pause") : t("play")}
                >
                  {playing && !atEnd ? (
                    <Pause size={16} aria-hidden="true" />
                  ) : (
                    <Play size={16} aria-hidden="true" />
                  )}
                </Button>
                <Button
                  type="button"
                  size="icon"
                  disabled={!step || atEnd}
                  onClick={() => showStep(position + 1)}
                  aria-label={t("next")}
                >
                  <ArrowRight size={16} aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  size="icon"
                  disabled={!step}
                  onClick={() => showStep(0)}
                  aria-label={t("restart")}
                >
                  <RotateCcw size={16} aria-hidden="true" />
                </Button>
                <Select
                  value={String(speed)}
                  onValueChange={(value) => setSpeed(Number(value))}
                >
                  <SelectTrigger
                    aria-label={t("speed")}
                    className="data-[size=default]:h-9"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[0.25, 0.5, 1, 1.5, 2, 4].map((amount) => (
                      <SelectItem value={String(amount)} key={amount}>
                        {amount}×
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  type="button"
                  disabled={!step || atEnd}
                  aria-label={t("finish")}
                  title={t("finish")}
                  className="max-xl:size-9 max-xl:px-0"
                  onClick={() => result && showStep(result.steps.length - 1)}
                >
                  <SkipForward />
                  <span className="max-xl:hidden">{t("finish")}</span>
                </Button>
                <div className="min-w-20 flex-1 max-sm:mt-2 max-sm:basis-full">
                  {last > 0 && (
                    <Slider
                      min={0}
                      max={last}
                      value={[position]}
                      thumbLabel={t("trace", { position, total: last })}
                      onValueChange={([value]) => showStep(value)}
                    />
                  )}
                </div>
              </div>
            </form>
          </section>
        </section>
        <aside
          className={cn(
            "min-w-0 shrink-0 divide-y overflow-y-auto border-t lg:w-72 lg:border-t-0 lg:border-l xl:w-80",
            !right && "lg:hidden",
          )}
          aria-label={t("inspector")}
        >
          <h2 className="px-4 py-3 font-medium">{t("inspector")}</h2>
          <div className="p-4">
            <p
              role="status"
              className={cn(
                "font-semibold",
                !step || (atEnd && !result?.accepted)
                  ? "text-danger"
                  : "text-accent",
              )}
            >
              {announcement}
            </p>
            {step && (
              <div className="mt-2 space-y-1 break-words text-secondary">
                <p>{t("active", { states: nameStates(active) })}</p>
                {playedSymbol != null && (
                  <p>
                    {t("read", {
                      symbol: playedSymbol,
                      from: nameStates(step.previousStates),
                    })}
                  </p>
                )}
                {!atEnd && nextSymbol !== undefined && (
                  <p>{t("readNext", { symbol: nextSymbol })}</p>
                )}
                {atEnd && result?.accepted != null && (
                  <p>
                    {t(
                      result.accepted
                        ? "reasonAccepted"
                        : step.explanationKey === "deadEnd"
                          ? "reasonDeadEnd"
                          : "reasonRejected",
                    )}
                  </p>
                )}
              </div>
            )}
            {result && (
              <TracePanel
                machine={machine}
                input={input}
                tokenMode={tokenMode}
                result={result}
                position={position}
                onSeek={showStep}
              />
            )}
          </div>
          <Batch valid={report.isValid} tokenMode={tokenMode} />
          <details>
            <summary className="cursor-pointer px-4 py-3 font-medium">
              {t("table")}
            </summary>
            <TransitionTable active={traversed} />
          </details>
          <details open={report.errors.length > 0 || undefined}>
            <summary className="cursor-pointer px-4 py-3 font-medium">
              {t("diagnostics", { count: issues.length })}
            </summary>
            <div className="border-t border-border px-4 py-3 text-sm">
              {issues.length ? (
                <ul className="max-h-72 space-y-2 overflow-auto">
                  {issues.slice(0, 80).map((issue) => (
                    <li
                      key={issue.id}
                      className="flex flex-wrap items-center gap-2"
                    >
                      <span
                        className={
                          issue.severity === "error"
                            ? "font-mono text-danger"
                            : "font-mono text-secondary"
                        }
                      >
                        {issue.code}
                      </span>
                      <span>
                        {diagnostic(issue.messageKey, issue.params ?? {})}
                      </span>
                      {[
                        "TR004",
                        "TR003",
                        "TR006",
                        "TR007",
                        "TR009",
                        "ST003",
                        "ST009",
                        "ST013",
                      ].includes(issue.code) && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const result = previewRepair(machine, issue)
                            setRepair(
                              result ? { source: machine, result } : null,
                            )
                          }}
                        >
                          {t("previewFix")}
                        </Button>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-secondary">{t("noDiagnostics")}</p>
              )}
              {repairReady && (
                <div className="mt-3 rounded-lg border border-border p-3">
                  <p>
                    {t("repairSummary", {
                      states: repairReady.states.length,
                      transitions: repairReady.transitions.length,
                    })}
                  </p>
                  <p className="mt-1 text-secondary">{t("repairReview")}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="default"
                      onClick={() => {
                        edit(() => repairReady)
                        setRepair(null)
                      }}
                    >
                      {t("applyFix")}
                    </Button>
                    <Button type="button" onClick={() => setRepair(null)}>
                      {t("cancelFix")}
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </details>
          <details>
            <summary className="px-4 py-3 font-medium">{t("formal")}</summary>
            <div className="px-4 pb-4">
              <MathExpression
                source={String.raw`M = (Q, \Sigma, \delta, q_0, F)`}
              />
            </div>
          </details>
        </aside>
      </div>
    </main>
  )
}
