"use client"

import { OpenMachine } from "@/components/common/open-machine"
import { Reveal } from "@/components/common/reveal"
import { CheckCircle, Circle } from "@/components/icons"
import { Canvas } from "@/components/simulator/canvas"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { problems } from "@/data/problems"
import { useKeptState } from "@/hooks/use-kept-state"
import { useMachineName } from "@/hooks/use-machine-name"
import { addState, blankMachine } from "@/lib/automata/edit"
import { verifySolution } from "@/lib/automata/verify"
import { cn } from "@/lib/utils"
import { useEditorStore } from "@/stores/editor-store"
import { useMachineStore } from "@/stores/machine-store"
import { usePreferences } from "@/stores/preferences-store"
import { useTranslations } from "next-intl"
import { useState } from "react"
import { CheckResult } from "./check-result"

export function Playground() {
  const t = useTranslations("playground")
  const machineName = useMachineName()
  const progress = usePreferences((state) => state.progress)
  const solve = usePreferences((state) => state.solve)
  const reset = usePreferences((state) => state.resetProgress)
  const practiceId = useEditorStore((state) => state.practiceId)
  const machine = useMachineStore((state) => state.machine)
  const [chosen, setSelected] = useKeptState<string | null>(
    "playground.selected",
    null,
  )
  const problem =
    problems.find((entry) => entry.id === (chosen ?? practiceId)) ?? problems[0]
  const selected = problem.id
  const [hints, setHints] = useKeptState(`playground.hints.${selected}`, 0)
  const [solution, setSolution] = useKeptState(
    `playground.solution.${selected}`,
    false,
  )
  const [result, setResult] = useState<ReturnType<
    typeof verifySolution
  > | null>(null)
  const key = `items.${problem.id}`
  const solved = problems.filter((entry) => progress[entry.id]).length
  const hintList = t.raw(`${key}.hints`) as string[]
  function chooseProblem(id: string) {
    setSelected(id)
    setResult(null)
  }
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[18rem_minmax(0,1fr)]">
      <Reveal className="space-y-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-secondary">
            {t("progress", { solved, total: problems.length })}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            className="text-secondary disabled:hidden max-lg:min-h-11"
            disabled={!solved}
            onClick={() => {
              reset()
              setResult(null)
            }}
          >
            {t("reset")}
          </Button>
        </div>
        <div
          className="h-1.5 overflow-hidden rounded-full bg-muted"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={problems.length}
          aria-valuenow={solved}
          aria-label={t("progressLabel")}
        >
          <div
            className="h-full bg-accent transition-[width]"
            style={{ width: `${(solved / problems.length) * 100}%` }}
          />
        </div>
        <Select value={selected} onValueChange={chooseProblem}>
          <SelectTrigger
            aria-label={t("allProblems")}
            className="h-11 w-full min-w-0 lg:hidden"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {problems.map((entry) => (
              <SelectItem key={entry.id} value={entry.id} className="min-h-11">
                {t(`items.${entry.id}.title`)} · {t(entry.difficulty)}
                {progress[entry.id] ? " · " + t("solved") : ""}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <ul className="hidden space-y-1 lg:block">
          {problems.map((entry) => (
            <li key={entry.id}>
              <Button
                type="button"
                variant="ghost"
                aria-current={entry.id === selected ? "true" : undefined}
                onClick={() => chooseProblem(entry.id)}
                className={cn(
                  "h-auto w-full justify-start gap-2 rounded-lg px-3 py-2 text-left font-normal",
                  entry.id === selected && "bg-muted font-medium",
                )}
              >
                {progress[entry.id] ? (
                  <CheckCircle
                    className="size-4 shrink-0 text-accent"
                    aria-label={t("solved")}
                  />
                ) : (
                  <Circle
                    className="size-4 shrink-0 text-secondary"
                    aria-hidden="true"
                  />
                )}
                <span className="min-w-0 flex-1 truncate">
                  {t(`items.${entry.id}.title`)}
                </span>
                <span className="text-xs text-secondary">
                  {t(entry.difficulty)}
                </span>
              </Button>
            </li>
          ))}
        </ul>
      </Reveal>
      <section className="space-y-5">
        <Reveal>
          <p className="font-mono text-xs text-secondary">
            {problem.type === "epsilon-nfa"
              ? "ε-NFA"
              : problem.type.toUpperCase()}{" "}
            · Σ = {`{${problem.alphabet.join(", ")}}`}
          </p>
          <h2 className="mt-1 text-xl font-semibold">{t(`${key}.title`)}</h2>
          <p className="mt-2 leading-relaxed text-secondary">
            {t(`${key}.statement`)}
          </p>
        </Reveal>
        <div className="flex flex-wrap gap-2 max-lg:[&>button]:min-h-11 max-sm:[&>button]:grow">
          <OpenMachine
            machine={{
              ...addState(blankMachine(problem.type, problem.alphabet), {
                position: { x: 160, y: 160 },
              }).machine,
              name: t(`${key}.title`),
            }}
            input={problem.samples[0]?.input.join("") ?? ""}
            practice={problem.id}
            variant="default"
          >
            {t("start")}
          </OpenMachine>
          <Button
            onClick={() => {
              const outcome = verifySolution(machine, problem)
              setResult(outcome)
              if (outcome.status === "correct") solve(problem.id)
            }}
          >
            {t("checkCurrent")}
          </Button>
        </div>
        <p className="text-xs text-secondary">
          {t("currentMachine", { name: machineName(machine) })}
        </p>
        {result && (
          <CheckResult result={result} hidden={problem.hidden.length} />
        )}
        <Reveal>
          <h3 className="text-sm font-medium">{t("samples")}</h3>
          <ul className="mt-2 flex flex-wrap gap-2">
            {problem.samples.map((sample, i) => (
              <li
                key={i}
                className="rounded-md border bg-surface px-2 py-1 text-sm"
              >
                <span className="font-mono">
                  {sample.input.join("") || "ε"}
                </span>{" "}
                <span
                  className={sample.expected ? "text-accent" : "text-danger"}
                >
                  {t(sample.expected ? "shouldAccept" : "shouldReject")}
                </span>
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal className="space-y-2">
          <h3 className="text-sm font-medium">{t("hints")}</h3>
          <ol className="list-decimal space-y-1 ps-5 text-sm text-secondary">
            {hintList.slice(0, hints).map((hint) => (
              <li key={hint}>{hint}</li>
            ))}
          </ol>
          <Button
            size="sm"
            variant="outline"
            disabled={hints >= hintList.length}
            onClick={() => setHints(hints + 1)}
          >
            {t("showHint", { shown: hints, total: hintList.length })}
          </Button>
        </Reveal>
        <Reveal className="space-y-2">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setSolution(!solution)}
            aria-expanded={solution}
          >
            {t(solution ? "hideSolution" : "showSolution")}
          </Button>
          {solution && (
            <div className="space-y-3 rounded-xl border bg-surface p-4">
              <p className="text-sm leading-relaxed text-secondary">
                {t(`${key}.solution`)}
              </p>
              <div className="h-56 overflow-hidden rounded-lg border">
                <Canvas machine={problem.reference} preview />
              </div>
            </div>
          )}
        </Reveal>
      </section>
    </div>
  )
}
