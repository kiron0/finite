"use client"

import { Legend } from "@/components/common/legend"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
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
import { useMachineStore } from "@/stores/machine-store"
import type { Automaton } from "@/types/automata"
import type { SimulationResult } from "@/types/simulation"
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  Pause,
  Play,
  Redo2,
  RotateCcw,
  Settings2,
  Undo2,
} from "lucide-react"
import { useTranslations } from "next-intl"
import { useEffect, useId, useMemo, useState } from "react"
import { Canvas } from "./canvas"
import { Editor } from "./editor"
import { TransitionTable } from "./editor/transition-table"
import { Batch } from "./simulation/batch"
import { TracePanel } from "./simulation/trace-panel"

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
  const strict = useMachineStore((state) => state.strict)
  const revision = useMachineStore((state) => state.revision)
  const move = useMachineStore((state) => state.move)
  const undo = useMachineStore((state) => state.undo)
  const redo = useMachineStore((state) => state.redo)
  const canUndo = useMachineStore((state) => state.past.length > 0)
  const canRedo = useMachineStore((state) => state.future.length > 0)
  const [run, setRun] = useState<{
    result: SimulationResult
    revision: number
    input: string
  } | null>(null)
  const [position, setPosition] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [tokenMode, setTokenMode] = useState(false)
  const result =
    run?.revision === revision && run.input === input ? run.result : null
  const step = result?.steps[position]
  const atEnd = Boolean(result && position >= result.steps.length - 1)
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
  const report = useMemo(
    () => validateMachine(machine, { strict, tokenMode }),
    [machine, strict, tokenMode],
  )
  const issues = [...report.errors, ...report.warnings, ...report.information]
  const repairReady = repair?.source === machine ? repair.result : null
  const mode = tokenMode ? "token" : "character"
  const inputReport =
    result?.status === "invalid"
      ? validateInput(input, machine.alphabet, { mode })
      : null
  const announcement =
    atEnd && result
      ? t(
          result.status === "accepted" ||
            result.status === "rejected" ||
            result.status === "limit-exceeded"
            ? result.status
            : "invalid",
        )
      : step
        ? t(step.explanationKey)
        : t("ready")

  useEffect(() => {
    if (!playing || !step || atEnd) return
    const timer = window.setTimeout(
      () => setPosition((previous) => previous + 1),
      700 / speed,
    )
    return () => window.clearTimeout(timer)
  }, [playing, step, atEnd, speed])

  function simulateInput() {
    const result = report.isValid
      ? simulate(machine, input, { strict, mode })
      : ({
          status: "invalid",
          accepted: null,
          steps: [],
          finalStates: [],
          consumedSymbols: 0,
          executionTime: 0,
        } satisfies SimulationResult)
    setRun({ result, revision, input })
    setPosition(0)
    setPlaying(false)
  }
  function showStep(next: number) {
    setPlaying(false)
    setPosition(next)
  }
  const nameStates = (ids: string[]) =>
    ids.map((id) => labels.get(id) ?? id).join(", ") || "∅"
  const nextSymbol = step?.remainingInput[0]
  const playedSymbol = step?.symbol

  return (
    <div
      className="mt-5"
      tabIndex={0}
      role="region"
      aria-label={t("title")}
      onKeyDown={(event) => {
        if (
          event.nativeEvent.isComposing ||
          (event.target instanceof HTMLElement &&
            event.target.closest(
              "input,textarea,select,button,[contenteditable]",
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
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="min-w-0">
          <section
            className="sheet min-w-0 overflow-hidden"
            aria-label={t("diagram")}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-2">
              <h2 className="font-semibold">{t("diagram")}</h2>
              <div className="hidden xl:block">
                <Legend />
              </div>
              <a
                href="#machine"
                className="text-sm font-medium text-accent lg:hidden"
              >
                {t("editMachine")}
              </a>
              <div className="flex gap-1.5">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  disabled={!canUndo}
                  onClick={undo}
                  aria-label={t("undo")}
                >
                  <Undo2 size={16} aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  disabled={!canRedo}
                  onClick={redo}
                  aria-label={t("redo")}
                >
                  <Redo2 size={16} aria-hidden="true" />
                </Button>
              </div>
            </div>
            <Canvas
              key={machine.id}
              machine={machine}
              active={active}
              traversed={traversed}
              onMove={move}
            />
            <div className="border-t border-border bg-muted px-4 py-3 sm:px-5">
              <p
                role="status"
                className={
                  atEnd && result?.status !== "accepted"
                    ? "text-sm font-medium text-danger"
                    : "text-sm font-medium text-accent"
                }
                aria-live="polite"
              >
                {announcement}
              </p>
              {atEnd && result?.accepted !== null && step && (
                <p className="mt-1 text-sm text-secondary">
                  {t(
                    result?.accepted
                      ? "reasonAccepted"
                      : step.explanationKey === "deadEnd"
                        ? "reasonDeadEnd"
                        : "reasonRejected",
                  )}
                </p>
              )}
              {step && (
                <div className="mt-2 grid min-w-0 grid-cols-2 gap-3">
                  <div>
                    <h3 className="text-xs text-secondary">{t("now")}</h3>
                    <p className="mt-1 text-sm break-words">
                      {t("active", { states: nameStates(active) })}
                    </p>
                    {playedSymbol !== null && playedSymbol !== undefined && (
                      <p className="mt-1 text-sm break-words text-secondary">
                        {t("read", {
                          symbol: playedSymbol,
                          from: nameStates(step.previousStates),
                        })}
                      </p>
                    )}
                  </div>
                  <div>
                    <h3 className="text-xs text-secondary">{t("nextUp")}</h3>
                    <p className="mt-1 text-sm break-words">
                      {nextSymbol !== undefined && !atEnd
                        ? t("readNext", { symbol: nextSymbol })
                        : t("noNext")}
                    </p>
                    {nextSymbol !== undefined && !atEnd && (
                      <p className="mt-1 font-mono text-xs break-all text-secondary">
                        {step.remainingInput.slice(0, 30).join(" ")}
                        {step.remainingInput.length > 30 ? " …" : ""}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
            <section
              className="min-w-0 border-t border-border p-4 sm:px-5"
              aria-label={t("controls")}
            >
              <form
                onSubmit={(event) => {
                  event.preventDefault()
                  simulateInput()
                }}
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
                        setRun(null)
                        setPlaying(false)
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
                      setRun(null)
                      setPlaying(false)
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
                      setRun(null)
                      setPlaying(false)
                    }}
                  >
                    ε
                  </Button>
                  <Button type="submit" variant="default">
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
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    size="icon-lg"
                    disabled={!step || position === 0}
                    onClick={() => showStep(position - 1)}
                    aria-label={t("previous")}
                  >
                    <ArrowLeft size={16} aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    size="icon-lg"
                    disabled={!step || atEnd}
                    onClick={() => setPlaying(!playing)}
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
                    size="icon-lg"
                    disabled={!step || atEnd}
                    onClick={() => showStep(position + 1)}
                    aria-label={t("next")}
                  >
                    <ArrowRight size={16} aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    size="icon-lg"
                    disabled={!result}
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
                      className="data-[size=default]:h-10"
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
                    className="max-sm:grow"
                    onClick={() => result && showStep(result.steps.length - 1)}
                  >
                    {t("finish")}
                  </Button>
                </div>
              </form>
              <div className="empty:hidden">
                {result && result.steps.length > 1 && (
                  <div className="mt-4">
                    <p className="text-sm text-secondary">
                      {t("trace", { position, total: result.steps.length - 1 })}
                    </p>
                    <Slider
                      className="mt-3"
                      min={0}
                      max={result.steps.length - 1}
                      value={[position]}
                      thumbLabel={t("trace", {
                        position,
                        total: result.steps.length - 1,
                      })}
                      onValueChange={([value]) => showStep(value)}
                    />
                  </div>
                )}
              </div>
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
            </section>
          </section>
          <div className="sheet mt-5 divide-y divide-border overflow-hidden">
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
          </div>
        </div>
        <Collapsible
          defaultOpen
          id="machine"
          className="sheet min-w-0 scroll-mt-4"
        >
          <CollapsibleTrigger asChild>
            <Button
              variant="ghost"
              className="group h-13 w-full justify-start rounded-xl text-base font-semibold has-[>svg]:px-4"
            >
              <Settings2 />
              {t("editMachine")}
              <ChevronDown className="ms-auto group-data-[state=open]:rotate-180" />
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="border-t border-border lg:max-h-[max(34rem,calc(100dvh-16rem))] lg:overflow-y-auto">
            <Editor />
          </CollapsibleContent>
        </Collapsible>
      </div>
    </div>
  )
}
