"use client"

import { Button } from "@/components/ui/button"
import { simulate } from "@/lib/automata/engine/simulate"
import { validateInput, validateMachine } from "@/lib/automata/validation"
import { useMachineStore } from "@/stores/machine-store"
import type { SimulationResult } from "@/types/simulation"
import {
  ArrowLeft,
  ArrowRight,
  Pause,
  Play,
  Redo2,
  RotateCcw,
  Undo2,
} from "lucide-react"
import { useTranslations } from "next-intl"
import { useEffect, useId, useMemo, useState } from "react"
import { Canvas } from "./canvas"
import { Editor } from "./editor"
import { TransitionTable } from "./editor/transition-table"
import { Batch } from "./simulation/batch"

const empty: string[] = []

export function Simulator() {
  const t = useTranslations("simulator")
  const diagnostic = useTranslations("validation")
  const id = useId()
  const machine = useMachineStore((state) => state.machine)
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
      className="mt-7"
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
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="min-w-0 space-y-4">
          <section
            className="min-w-0 overflow-hidden rounded-xl border border-border bg-surface"
            aria-label={t("diagram")}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-2">
              <h2 className="font-medium">{t("diagram")}</h2>
              <div className="flex gap-1.5">
                <Button
                  type="button"
                  className="min-h-8 px-2"
                  disabled={!canUndo}
                  onClick={undo}
                  aria-label={t("undo")}
                >
                  <Undo2 size={16} aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  className="min-h-8 px-2"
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
            <div className="border-t border-border px-4 py-3 sm:px-5">
              <p
                role="status"
                className="text-sm font-semibold"
                aria-live="polite"
              >
                {announcement}
              </p>
              {step && (
                <div className="mt-3 grid min-w-0 gap-3 sm:grid-cols-2">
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
          </section>

          <section
            className="min-w-0 rounded-xl border border-border bg-surface p-4 sm:p-5"
            aria-label={t("controls")}
          >
            <form
              onSubmit={(event) => {
                event.preventDefault()
                simulateInput()
              }}
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <label htmlFor={`${id}-input`} className="font-medium">
                  {t("input")}
                </label>
                <label className="flex items-center gap-1.5 text-sm text-secondary">
                  <input
                    type="checkbox"
                    checked={tokenMode}
                    onChange={(event) => {
                      setTokenMode(event.target.checked)
                      setRun(null)
                      setPlaying(false)
                    }}
                  />
                  {t("tokenMode")}
                </label>
              </div>
              <div className="mt-2 grid grid-cols-[minmax(0,1fr)_auto] gap-2">
                <input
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
                  className="block w-full min-w-0 rounded-md border border-border bg-background px-3 py-2 font-mono"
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
              </div>
              <p className="mt-2 text-sm break-words text-secondary">
                {t("symbols", { symbols: machine.alphabet.join(", ") || "∅" })}
              </p>
              {inputReport?.errors[0] && (
                <p className="mt-2 text-sm text-danger">
                  {diagnostic(
                    inputReport.errors[0].messageKey,
                    inputReport.errors[0].params ?? {},
                  )}
                </p>
              )}
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <Button
                  type="submit"
                  className="border-accent bg-accent text-background hover:bg-accent/90"
                >
                  {t("run")}
                </Button>
                <Button
                  type="button"
                  disabled={!step || position === 0}
                  onClick={() => showStep(position - 1)}
                  aria-label={t("previous")}
                >
                  <ArrowLeft size={16} aria-hidden="true" />
                </Button>
                <Button
                  type="button"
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
                  disabled={!step || atEnd}
                  onClick={() => showStep(position + 1)}
                  aria-label={t("next")}
                >
                  <ArrowRight size={16} aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  disabled={!result}
                  onClick={() => showStep(0)}
                  aria-label={t("restart")}
                >
                  <RotateCcw size={16} aria-hidden="true" />
                </Button>
                <select
                  className="min-h-10 rounded-md border border-border bg-background px-2 text-sm"
                  value={speed}
                  aria-label={t("speed")}
                  onChange={(event) => setSpeed(Number(event.target.value))}
                >
                  {[0.25, 0.5, 1, 1.5, 2, 4].map((amount) => (
                    <option value={amount} key={amount}>
                      {amount}×
                    </option>
                  ))}
                </select>
                <Button
                  type="button"
                  disabled={!step || atEnd}
                  onClick={() => result && showStep(result.steps.length - 1)}
                >
                  {t("finish")}
                </Button>
              </div>
            </form>
            <div className="empty:hidden">
              {result && result.steps.length > 1 && (
                <div className="mt-4">
                  <label
                    htmlFor={`${id}-step`}
                    className="text-sm text-secondary"
                  >
                    {t("trace", { position, total: result.steps.length - 1 })}
                  </label>
                  <input
                    id={`${id}-step`}
                    type="range"
                    min={0}
                    max={result.steps.length - 1}
                    value={position}
                    className="mt-2 w-full accent-accent"
                    onChange={(event) => showStep(Number(event.target.value))}
                  />
                </div>
              )}
            </div>
          </section>
          <Batch valid={report.isValid} tokenMode={tokenMode} />
          <details className="rounded-xl border border-border bg-surface">
            <summary className="cursor-pointer px-4 py-3 font-medium">
              {t("table")}
            </summary>
            <TransitionTable active={traversed} />
          </details>
          <details
            className="rounded-xl border border-border bg-surface"
            open={report.errors.length > 0 || undefined}
          >
            <summary className="cursor-pointer px-4 py-3 font-medium">
              {t("diagnostics", { count: issues.length })}
            </summary>
            <div className="border-t border-border px-4 py-3 text-sm">
              {issues.length ? (
                <ul className="max-h-72 space-y-2 overflow-auto">
                  {issues.slice(0, 80).map((issue) => (
                    <li key={issue.id} className="flex items-start gap-2">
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
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-secondary">{t("noDiagnostics")}</p>
              )}
            </div>
          </details>
        </div>
        <details
          className="min-w-0 self-start rounded-xl border border-border bg-surface"
          open
        >
          <summary className="cursor-pointer border-b border-border px-4 py-3 font-medium">
            {t("editMachine")}
          </summary>
          <Editor />
        </details>
      </div>
    </div>
  )
}
