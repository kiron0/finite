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
  ChevronLeft,
  ChevronRight,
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
import { useEffect, useEffectEvent, useId, useMemo, useState } from "react"
import { Canvas } from "./canvas"
import { RuntimeCanvas } from "./canvas/runtime"
import { Editor } from "./editor"
import { TransitionTable } from "./editor/transition-table"
import { PanelHeader, PanelSection } from "./panel"
import { Batch } from "./simulation/batch"
import { TraceSections, TraceTape } from "./simulation/trace-panel"
import { usePlayback } from "./simulation/use-playback"

const empty: string[] = []
const repairable = new Set([
  "TR004",
  "TR003",
  "TR006",
  "TR007",
  "TR009",
  "ST003",
  "ST009",
  "ST013",
])

function Divider() {
  return (
    <span aria-hidden="true" className="mx-1 h-5 w-px shrink-0 bg-border" />
  )
}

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
  const [checksOpen, setChecksOpen] = useState<boolean | null>(null)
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
  const finished = Boolean(step) && atEnd
  const verdict = !step
    ? "invalid"
    : !atEnd
      ? null
      : result?.status === "limit-exceeded"
        ? "limit-exceeded"
        : result?.accepted
          ? "accepted"
          : "rejected"
  const announcement = verdict
    ? t(verdict)
    : step
      ? t(step.explanationKey)
      : t("invalid")
  const nameStates = (ids: string[]) =>
    ids.map((id) => labels.get(id) ?? id).join(", ") || "∅"
  const nextSymbol = step?.remainingInput[0]
  const playedSymbol = step?.symbol
  const accepting = machine.states.filter((state) => state.isAccepting)
  const startLabel = machine.initialStateId
    ? labels.get(machine.initialStateId)
    : undefined

  const onKey = useEffectEvent((event: KeyboardEvent) => {
    if (
      event.isComposing ||
      (event.target instanceof HTMLElement &&
        event.target.closest(
          "input,textarea,select,[role=slider],[role=combobox],[role=listbox],[role=radio],[role=menuitem],[contenteditable]",
        ))
    )
      return
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z") {
      event.preventDefault()
      if (event.shiftKey) redo()
      else undo()
    } else if (
      (event.ctrlKey || event.metaKey) &&
      event.key.toLowerCase() === "y"
    ) {
      event.preventDefault()
      redo()
    } else if (event.ctrlKey || event.metaKey || event.altKey) {
      return
    } else if (step && event.key === "ArrowLeft" && position > 0) {
      event.preventDefault()
      showStep(position - 1)
    } else if (step && event.key === "ArrowRight" && !atEnd) {
      event.preventDefault()
      showStep(position + 1)
    }
  })
  useEffect(() => {
    const listener = (event: KeyboardEvent) => onKey(event)
    window.addEventListener("keydown", listener)
    return () => window.removeEventListener("keydown", listener)
  }, [])

  return (
    <main
      className="workspace flex min-h-dvh flex-col lg:h-dvh lg:min-h-[36rem] lg:overflow-hidden"
      aria-label={t("title")}
    >
      <header className="flex shrink-0 flex-wrap items-center gap-2 border-b bg-background px-3 py-2 lg:h-14 lg:flex-nowrap lg:py-0">
        <div className="flex min-w-0 flex-1 items-center gap-1">
          <h1 className="sr-only">{t("title")}</h1>
          <Brand />
          <Divider />
          <Button
            size="icon-sm"
            variant="ghost"
            className="hidden lg:inline-flex"
            aria-label={t("left")}
            aria-pressed={left}
            title={t("left")}
            onClick={() => setLeft(!left)}
          >
            <PanelLeft />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="lg:hidden"
            aria-expanded={mobileEdit}
            onClick={() => setMobileEdit(!mobileEdit)}
          >
            <Settings2 />
            {t("edit")}
          </Button>
        </div>
        <div
          role="group"
          aria-label={t("traceView")}
          className="segment order-last w-full lg:order-none lg:w-auto"
        >
          <button
            type="button"
            aria-pressed={!path}
            onClick={() => setPath(false)}
          >
            {t("machine")}
          </button>
          <button
            type="button"
            aria-pressed={path}
            onClick={() => setPath(true)}
          >
            {t("path")}
          </button>
        </div>
        <div className="flex flex-1 items-center justify-end gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={t("undo")}
            title={`${t("undo")} (Ctrl/⌘ Z)`}
            disabled={!canUndo}
            onClick={undo}
          >
            <Undo2 />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={t("redo")}
            title={`${t("redo")} (Shift Ctrl/⌘ Z)`}
            disabled={!canRedo}
            onClick={redo}
          >
            <Redo2 />
          </Button>
          <Divider />
          <Settings />
          <Button
            size="icon-sm"
            variant="ghost"
            className="hidden lg:inline-flex"
            aria-label={t("right")}
            aria-pressed={right}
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
            "workspace-panel flex w-full shrink-0 flex-col border-b bg-background lg:w-72 lg:border-r lg:border-b-0",
            !mobileEdit && "max-lg:hidden",
            !left && "lg:hidden",
          )}
          aria-label={t("editMachine")}
        >
          <PanelHeader title={t("editMachine")} />
          <div className="min-h-0 flex-1 overflow-y-auto">
            <Editor />
          </div>
        </aside>

        <section
          className="flex min-w-0 flex-1 flex-col"
          aria-label={t("diagram")}
        >
          <div className="relative h-[clamp(16rem,42dvh,30rem)] min-h-0 bg-surface lg:h-auto lg:flex-1">
            {path ? (
              step && result ? (
                <RuntimeCanvas
                  machine={machine}
                  result={result}
                  position={position}
                />
              ) : (
                <div className="grid h-full place-items-center p-6 text-center text-sm text-secondary">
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
            <p className="pointer-events-none absolute top-3 left-3 rounded-md bg-surface/90 px-2 py-1 text-xs text-secondary backdrop-blur-sm max-md:hidden">
              {path ? t("pathHint") : t("editHint")}
            </p>
            <div className="pointer-events-none absolute right-3 bottom-3 rounded-md bg-surface/90 px-2 py-1.5 backdrop-blur-sm max-sm:hidden">
              <Legend />
            </div>
          </div>

          <section
            className="shrink-0 border-t bg-background px-4 py-3"
            aria-label={t("controls")}
          >
            <form
              onSubmit={(event) => {
                event.preventDefault()
                setPath(true)
                run()
              }}
              className="mx-auto flex max-w-3xl flex-col gap-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                <Label
                  htmlFor={`${id}-input`}
                  className="text-xs font-medium text-secondary"
                >
                  {t("input")}
                </Label>
                <Label
                  htmlFor={`${id}-tokens`}
                  className="flex items-center gap-1.5 text-xs font-normal text-secondary"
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
              <div className="flex gap-2">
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
                  aria-invalid={inputReport?.errors[0] ? true : undefined}
                  aria-describedby={`${id}-symbols`}
                  className="h-9 flex-1 font-mono"
                />
                <Button
                  type="button"
                  size="icon"
                  className="font-mono"
                  aria-label={t("emptyInput")}
                  title={t("emptyInput")}
                  onClick={() => {
                    setInput("")
                    setPath(true)
                  }}
                >
                  ε
                </Button>
                <Button
                  type="submit"
                  variant="default"
                  size="default"
                  disabled={!step}
                >
                  <Play />
                  {t("run")}
                </Button>
              </div>
              <p
                id={`${id}-symbols`}
                className={cn(
                  "text-xs break-words",
                  inputReport?.errors[0] ? "text-danger" : "text-secondary",
                )}
              >
                {inputReport?.errors[0]
                  ? diagnostic(
                      inputReport.errors[0].messageKey,
                      inputReport.errors[0].params ?? {},
                    )
                  : t("symbols", {
                      symbols: machine.alphabet.join(", ") || "∅",
                    })}
              </p>
              <div className="flex flex-wrap items-center gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  disabled={!step || position === 0}
                  onClick={() => showStep(0)}
                  aria-label={t("restart")}
                  title={t("restart")}
                >
                  <RotateCcw />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  disabled={!step || position === 0}
                  onClick={() => showStep(position - 1)}
                  aria-label={t("previous")}
                  title={`${t("previous")} (←)`}
                >
                  <ChevronLeft />
                </Button>
                <Button
                  type="button"
                  size="icon-sm"
                  disabled={!last}
                  onClick={() => {
                    setPath(true)
                    toggle()
                  }}
                  aria-label={playing && !atEnd ? t("pause") : t("play")}
                  title={playing && !atEnd ? t("pause") : t("play")}
                >
                  {playing && !atEnd ? <Pause /> : <Play />}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  disabled={!step || atEnd}
                  onClick={() => showStep(position + 1)}
                  aria-label={t("next")}
                  title={`${t("next")} (→)`}
                >
                  <ChevronRight />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  disabled={!step || atEnd}
                  aria-label={t("finish")}
                  title={t("finish")}
                  onClick={() => result && showStep(result.steps.length - 1)}
                >
                  <SkipForward />
                </Button>
                <div className="mx-2 flex min-w-24 flex-1 items-center gap-3 max-sm:order-last max-sm:mx-0 max-sm:mt-1 max-sm:basis-full">
                  <Slider
                    min={0}
                    max={Math.max(1, last)}
                    value={[position]}
                    disabled={!last}
                    thumbLabel={t("trace", { position, total: last })}
                    onValueChange={([value]) => showStep(value)}
                  />
                  <span className="shrink-0 font-mono text-xs text-secondary tabular-nums">
                    {position}/{last}
                  </span>
                </div>
                <Select
                  value={String(speed)}
                  onValueChange={(value) => setSpeed(Number(value))}
                >
                  <SelectTrigger
                    size="sm"
                    aria-label={t("speed")}
                    title={t("speed")}
                    className="w-[4.5rem] font-mono text-xs max-sm:ms-auto"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[0.25, 0.5, 1, 1.5, 2, 4].map((amount) => (
                      <SelectItem
                        value={String(amount)}
                        key={amount}
                        className="font-mono text-xs"
                      >
                        {amount}×
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </form>
          </section>
        </section>

        <aside
          className={cn(
            "workspace-panel flex min-w-0 shrink-0 flex-col border-t bg-background lg:w-80 lg:border-t-0 lg:border-l",
            !right && "lg:hidden",
          )}
          aria-label={t("inspector")}
        >
          <PanelHeader
            title={t("inspector")}
            meta={
              verdict &&
              verdict !== "invalid" && (
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-xs font-medium",
                    verdict === "accepted"
                      ? "bg-highlight text-accent"
                      : "bg-danger/10 text-danger",
                  )}
                >
                  {t(verdict)}
                </span>
              )
            }
          />
          <div className="min-h-0 flex-1 overflow-y-auto">
            <div className="flex flex-col gap-4 border-b p-4">
              <div className="space-y-1.5">
                <p
                  role="status"
                  className={cn(
                    "text-sm font-semibold",
                    verdict === "accepted"
                      ? "text-accent"
                      : verdict
                        ? "text-danger"
                        : "text-foreground",
                  )}
                >
                  {announcement}
                </p>
                {step && (
                  <div className="space-y-1 text-sm break-words text-secondary">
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
                    {finished && result?.accepted != null && (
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
              </div>
              {result && (
                <TraceTape
                  input={input}
                  tokenMode={tokenMode}
                  result={result}
                  position={position}
                  onSeek={showStep}
                />
              )}
            </div>
            {result && (
              <TraceSections
                machine={machine}
                input={input}
                tokenMode={tokenMode}
                result={result}
                position={position}
                onSeek={showStep}
              />
            )}
            <PanelSection title={t("table")}>
              <TransitionTable active={traversed} />
            </PanelSection>
            <Batch valid={report.isValid} tokenMode={tokenMode} />
            <PanelSection
              title={t("diagnostics", { count: issues.length })}
              open={checksOpen ?? report.errors.length > 0}
              onOpenChange={setChecksOpen}
              meta={
                report.errors.length > 0 && (
                  <span
                    aria-hidden="true"
                    className="size-2 rounded-full bg-danger"
                  />
                )
              }
            >
              {issues.length ? (
                <ul className="max-h-72 space-y-2 overflow-auto text-sm">
                  {issues.slice(0, 80).map((issue) => (
                    <li
                      key={issue.id}
                      className="flex flex-col gap-1.5 rounded-lg border bg-surface p-2.5"
                    >
                      <div className="flex items-start gap-2">
                        <span
                          className={cn(
                            "shrink-0 rounded px-1.5 py-0.5 font-mono text-[11px] leading-4",
                            issue.severity === "error"
                              ? "bg-danger/10 text-danger"
                              : "bg-muted text-secondary",
                          )}
                        >
                          {issue.code}
                        </span>
                        <span className="min-w-0 break-words">
                          {diagnostic(issue.messageKey, issue.params ?? {})}
                        </span>
                      </div>
                      {repairable.has(issue.code) && (
                        <Button
                          type="button"
                          variant="outline"
                          size="xs"
                          className="self-start"
                          onClick={() => {
                            const fixed = previewRepair(machine, issue)
                            setRepair(
                              fixed ? { source: machine, result: fixed } : null,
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
                <p className="text-sm text-secondary">{t("noDiagnostics")}</p>
              )}
              {repairReady && (
                <div className="mt-3 rounded-lg border bg-surface p-3 text-sm">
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
                      size="sm"
                      onClick={() => {
                        edit(() => repairReady)
                        setRepair(null)
                      }}
                    >
                      {t("applyFix")}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => setRepair(null)}
                    >
                      {t("cancelFix")}
                    </Button>
                  </div>
                </div>
              )}
            </PanelSection>
            <PanelSection title={t("formal")}>
              <div className="space-y-2 text-sm">
                <MathExpression
                  source={String.raw`M = (Q, \Sigma, \delta, q_0, F)`}
                />
                <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1.5 font-mono">
                  <dt className="text-secondary">Q</dt>
                  <dd className="break-words">
                    {`{${machine.states.map((state) => state.label).join(", ")}}`}
                  </dd>
                  <dt className="text-secondary">Σ</dt>
                  <dd className="break-words">
                    {`{${machine.alphabet.join(", ")}}`}
                  </dd>
                  <dt className="text-secondary">δ</dt>
                  <dd className="font-sans text-secondary">{t("table")}</dd>
                  <dt className="text-secondary">q₀</dt>
                  <dd className="break-words">{startLabel ?? "∅"}</dd>
                  <dt className="text-secondary">F</dt>
                  <dd className="break-words">
                    {`{${accepting.map((state) => state.label).join(", ")}}`}
                  </dd>
                </dl>
              </div>
            </PanelSection>
          </div>
        </aside>
      </div>
    </main>
  )
}
