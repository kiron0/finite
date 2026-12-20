"use client"

import { OpenMachine } from "@/components/common/open-machine"
import { Reveal } from "@/components/common/reveal"
import {
  ChevronLeft,
  ChevronRight,
  Loader,
  Play,
  Square,
} from "@/components/icons"
import { Canvas } from "@/components/simulator/canvas"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { examples } from "@/data/examples"
import { library } from "@/data/examples/library"
import { useAlgorithm } from "@/hooks/use-algorithm"
import { useKeptState } from "@/hooks/use-kept-state"
import { useMachineName } from "@/hooks/use-machine-name"
import type { EquivalenceResult } from "@/lib/automata/algorithms/equivalence"
import type { MinimizeResult } from "@/lib/automata/algorithms/minimize-dfa"
import type { ClosureRow } from "@/lib/automata/algorithms/remove-epsilon"
import type { SubsetResult } from "@/lib/automata/algorithms/subset-construction"
import { simulate } from "@/lib/automata/engine/simulate"
import type { AlgorithmRequest } from "@/lib/automata/run"
import { cn } from "@/lib/utils"
import { useMachineStore } from "@/stores/machine-store"
import type { Automaton } from "@/types/automata"
import { useTranslations } from "next-intl"
import { useId, useState, type ReactNode } from "react"

const operations = [
  "subset",
  "remove-epsilon",
  "epsilon-to-dfa",
  "minimize",
  "equivalence",
  "inclusion",
  "union",
  "intersection",
  "difference",
  "symmetric-difference",
  "concatenate",
  "complement",
  "star",
  "emptiness",
] as const
type Operation = (typeof operations)[number]
const binary = new Set<Operation>([
  "equivalence",
  "inclusion",
  "union",
  "intersection",
  "difference",
  "symmetric-difference",
  "concatenate",
])

function typeName(type: Automaton["type"]) {
  return type === "epsilon-nfa" ? "ε-NFA" : type.toUpperCase()
}

function MachinePicker({
  label,
  value,
  onChange,
  current,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  current: Automaton
}) {
  const t = useTranslations("converter")
  const machineName = useMachineName()
  const examples = useTranslations("examples")
  const id = useId()
  return (
    <div className="grid grid-cols-1 gap-1.5">
      <Label htmlFor={id} className="text-xs font-medium text-secondary">
        {label}
      </Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger id={id} className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent
          position="popper"
          className="max-h-80 max-w-[calc(100vw-1rem)] [overflow-wrap:anywhere]"
        >
          <SelectItem value="current">
            {t("current", {
              name: machineName(current),
              type: typeName(current.type),
            })}
          </SelectItem>
          <SelectGroup>
            {library.map((example) => (
              <SelectItem key={example.slug} value={example.slug}>
                {typeName(example.type)} · {examples(example.titleKey)}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  )
}

function Section({
  title,
  children,
}: {
  title: ReactNode
  children: ReactNode
}) {
  return (
    <Reveal as="section" className="space-y-3 rounded-xl border bg-surface p-4">
      <h2 className="text-sm font-medium">{title}</h2>
      {children}
    </Reveal>
  )
}

function Diagram({ machine }: { machine: Automaton }) {
  const t = useTranslations("converter")
  return (
    <Section title={t("result")}>
      <div className="h-72 overflow-hidden rounded-lg border">
        <Canvas machine={machine} embedded />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-secondary">
          {t("summary", {
            type: typeName(machine.type),
            states: machine.states.length,
            transitions: machine.transitions.length,
          })}
        </p>
        <OpenMachine machine={machine} variant="default" size="sm">
          {t("open")}
        </OpenMachine>
      </div>
    </Section>
  )
}

function SubsetView({
  value,
  source,
}: {
  value: SubsetResult
  source: Automaton
}) {
  const t = useTranslations("converter")
  const [step, setStep] = useState(0)
  const rows = new Map(value.subsets.map((row) => [row.id, row]))
  const current = value.steps[step]
  return (
    <>
      <Diagram machine={value.machine} />
      <Section title={t("subsets")}>
        <div className="overflow-auto rounded-lg border">
          <Table>
            <TableHeader className="text-xs">
              <TableRow className="border-b">
                <TableHead className="px-3 py-2">{t("dfaState")}</TableHead>
                <TableHead className="px-3 py-2">
                  {t("nfaStates", { type: typeName(source.type) })}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {value.subsets.map((row) => (
                <TableRow
                  key={row.id}
                  className={cn(
                    "border-b font-mono last:border-b-0",
                    current &&
                      (current.from === row.id || current.to === row.id) &&
                      "bg-highlight",
                  )}
                >
                  <TableCell className="px-3 py-1.5">
                    {row.id === value.machine.initialStateId ? "→ " : ""}
                    {row.accepting ? "* " : ""}
                    {row.label}
                  </TableCell>
                  <TableCell className="px-3 py-1.5">
                    {row.stateLabel}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Section>
      {value.steps.length > 0 && (
        <Section title={t("walkthrough")}>
          <div className="flex items-center gap-2">
            <Button
              size="icon-sm"
              variant="outline"
              aria-label={t("previous")}
              disabled={step === 0}
              onClick={() => setStep(step - 1)}
            >
              <ChevronLeft />
            </Button>
            <span className="font-mono text-xs text-secondary tabular-nums">
              {step + 1}/{value.steps.length}
            </span>
            <Button
              size="icon-sm"
              variant="outline"
              aria-label={t("next")}
              disabled={step === value.steps.length - 1}
              onClick={() => setStep(step + 1)}
            >
              <ChevronRight />
            </Button>
          </div>
          {current && (
            <p className="text-sm" aria-live="polite">
              {t(current.created ? "stepNew" : "stepKnown", {
                from: `${rows.get(current.from)?.label} = ${rows.get(current.from)?.stateLabel}`,
                symbol: current.symbol,
                to: `${rows.get(current.to)?.label} = ${rows.get(current.to)?.stateLabel}`,
              })}
            </p>
          )}
        </Section>
      )}
    </>
  )
}

function ClosureView({
  value,
}: {
  value: { machine: Automaton; closures: ClosureRow[] }
}) {
  const t = useTranslations("converter")
  return (
    <>
      <Diagram machine={value.machine} />
      <Section title={t("closures")}>
        <p className="text-xs text-secondary">{t("closureFormula")}</p>
        <div className="overflow-auto rounded-lg border">
          <Table>
            <TableHeader className="text-xs">
              <TableRow className="border-b">
                <TableHead className="px-3 py-2">{t("state")}</TableHead>
                <TableHead className="px-3 py-2">ε-closure</TableHead>
                <TableHead className="px-3 py-2">{t("accepting")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {value.closures.map((row) => (
                <TableRow
                  key={row.state}
                  className="border-b font-mono last:border-b-0"
                >
                  <TableCell className="px-3 py-1.5">{row.label}</TableCell>
                  <TableCell className="px-3 py-1.5">
                    {row.closureLabel}
                  </TableCell>
                  <TableCell className="px-3 py-1.5 font-sans">
                    {row.accepting ? t("yes") : t("no")}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Section>
    </>
  )
}

function MinimizeView({ value }: { value: MinimizeResult }) {
  const t = useTranslations("converter")
  return (
    <>
      <Diagram machine={value.machine} />
      <Section title={t("partitions")}>
        <p className="text-sm">
          {t("counts", { before: value.before, after: value.after })}
        </p>
        {value.unreachable.length > 0 && (
          <p className="text-sm text-secondary">
            {t("removed", { states: value.unreachable.join(", ") })}
          </p>
        )}
        {value.completed && (
          <p className="text-sm text-secondary">{t("completed")}</p>
        )}
        <ol className="space-y-1.5 font-mono text-sm">
          <li>
            <span className="font-sans text-xs text-secondary">
              {t("initialPartition")}
            </span>{" "}
            {value.initial.join("  ")}
          </li>
          {value.steps.map((split, i) => (
            <li key={i}>
              <span className="font-sans text-xs text-secondary">
                {t("split", { splitter: split.splitter, symbol: split.symbol })}
              </span>{" "}
              {split.block} → {split.into.join("  ")}
            </li>
          ))}
          <li>
            <span className="font-sans text-xs text-secondary">
              {t("finalPartition")}
            </span>{" "}
            {value.partitions.join("  ")}
          </li>
        </ol>
      </Section>
      <Section title={t("mapping")}>
        <div className="overflow-auto rounded-lg border">
          <Table>
            <TableHeader className="text-xs">
              <TableRow className="border-b">
                <TableHead className="px-3 py-2">{t("oldState")}</TableHead>
                <TableHead className="px-3 py-2">{t("newState")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {value.mapping.map((row) => (
                <TableRow
                  key={row.state}
                  className="border-b font-mono last:border-b-0"
                >
                  <TableCell className="px-3 py-1.5">{row.label}</TableCell>
                  <TableCell className="px-3 py-1.5">
                    {row.blockLabel}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Section>
    </>
  )
}

function Trace({
  machine,
  word,
  title,
}: {
  machine: Automaton
  word: string[]
  title: string
}) {
  const t = useTranslations("converter")
  const result = simulate(machine, word, { strict: false })
  const sim = useTranslations("simulator")
  const labels = new Map(machine.states.map((state) => [state.id, state.label]))
  return (
    <div className="rounded-lg border p-3">
      <p className="text-sm font-medium">
        {title}:{" "}
        <span className={result.accepted ? "text-accent" : "text-danger"}>
          {result.status === "limit-exceeded"
            ? sim("limit-exceeded")
            : t(result.accepted ? "accepted" : "rejected")}
        </span>
      </p>
      <ol className="mt-2 space-y-0.5 font-mono text-xs text-secondary">
        {result.steps.map((step) => (
          <li key={step.index}>
            {step.symbol ?? "—"} →{" "}
            {`{${step.currentStates.map((id) => labels.get(id)).join(", ")}}`}
          </li>
        ))}
      </ol>
    </div>
  )
}

export function Converter() {
  const t = useTranslations("converter")
  const exampleText = useTranslations("examples")
  const current = useMachineStore((state) => state.machine)
  const projectId = useMachineStore((state) => state.projectId)
  const fresh =
    !projectId && current.id === examples.dfa.id && current.type === "dfa"
  const [chosenOperation, setOperation] = useKeptState<Operation | null>(
    "converter.operation",
    null,
  )
  const [chosenMachine, setFirst] = useKeptState<string | null>(
    "converter.first",
    null,
  )
  const defaults: Record<Automaton["type"], Operation> = {
    dfa: "minimize",
    nfa: "subset",
    "epsilon-nfa": "remove-epsilon",
  }
  const first = chosenMachine ?? (fresh ? "nfa-ends-in-01" : "current")
  const [second, setSecond] = useKeptState("converter.second", library[2].slug)
  const { state, run, stop } = useAlgorithm()
  function pick(value: string) {
    const example = library.find((entry) => entry.slug === value)
    return example
      ? { ...example.machine, name: exampleText(example.titleKey) }
      : current
  }
  const a = pick(first)
  const b = pick(second)
  const operation = chosenOperation ?? defaults[a.type]
  const id = useId()
  function request(): AlgorithmRequest {
    switch (operation) {
      case "union":
      case "intersection":
      case "difference":
      case "symmetric-difference":
        return { op: "product", machine: a, other: b, operation }
      case "equivalence":
      case "inclusion":
      case "concatenate":
        return { op: operation, machine: a, other: b }
      default:
        return { op: operation, machine: a }
    }
  }
  const response = state.status === "done" ? state.response : null
  const value = response?.ok ? response.value : null
  return (
    <div className="grid grid-cols-1 gap-6 split:grid-cols-[20rem_minmax(0,1fr)]">
      <Reveal className="grid min-w-0 grid-cols-1 gap-4 lg:top-20 split:self-start sm:max-[56rem]:[@media(min-height:33rem)]:grid-cols-2 lg:[@media(min-height:44rem)]:sticky">
        <div className="min-w-0 space-y-4">
          <div className="grid grid-cols-1 gap-1.5">
            <Label htmlFor={id} className="text-xs font-medium text-secondary">
              {t("operation")}
            </Label>
            <Select
              value={operation}
              onValueChange={(value) => {
                stop()
                setFirst(first)
                setOperation(value as Operation)
              }}
            >
              <SelectTrigger id={id} className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent position="popper">
                {operations.map((entry) => (
                  <SelectItem key={entry} value={entry}>
                    {t(`op-${entry}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-secondary">{t(`about-${operation}`)}</p>
          </div>
          <MachinePicker
            label={t(binary.has(operation) ? "machineA" : "machine")}
            value={first}
            onChange={(value) => {
              stop()
              setOperation(operation)
              setFirst(value)
            }}
            current={current}
          />
          {binary.has(operation) && (
            <MachinePicker
              label={t("machineB")}
              value={second}
              onChange={(value) => {
                stop()
                setSecond(value)
              }}
              current={current}
            />
          )}
          {binary.has(operation) && (
            <p className="text-xs text-secondary">{t("alphabetNote")}</p>
          )}
          {state.status === "running" ? (
            <Button className="w-full" onClick={stop}>
              <Square />
              {t("cancel")}
            </Button>
          ) : (
            <Button
              className="w-full"
              variant="default"
              onClick={() => run(request())}
            >
              <Play />
              {t("run")}
            </Button>
          )}
        </div>
        <div className="grid min-h-44 overflow-hidden rounded-xl border bg-surface">
          <Canvas machine={a} preview />
        </div>
      </Reveal>
      <div
        className="min-w-0 space-y-4 [overflow-wrap:anywhere]"
        aria-live="polite"
      >
        {state.status === "idle" && (
          <Reveal className="rounded-xl border border-dashed p-10 text-center text-sm text-secondary">
            {t("empty")}
          </Reveal>
        )}
        {state.status === "running" && (
          <div className="flex items-center gap-2 rounded-xl border p-6 text-sm text-secondary">
            <Loader className="size-4 animate-spin" />
            {t("running")}
          </div>
        )}
        {response && !response.ok && (
          <p
            role="alert"
            className="rounded-xl border border-danger/40 bg-danger/5 p-4 text-sm text-danger"
          >
            {t(`error-${response.error}`)}
          </p>
        )}
        {value !== null &&
          state.status === "done" &&
          (() => {
            const op = state.request.op
            if (op === "subset" || op === "epsilon-to-dfa")
              return (
                <SubsetView
                  value={value as SubsetResult}
                  source={state.request.machine}
                />
              )
            if (op === "remove-epsilon")
              return (
                <ClosureView
                  value={
                    value as { machine: Automaton; closures: ClosureRow[] }
                  }
                />
              )
            if (op === "minimize")
              return <MinimizeView value={value as MinimizeResult} />
            if (op === "equivalence") {
              const result = value as EquivalenceResult
              return (
                <Section title={t("op-equivalence")}>
                  <p
                    className={cn(
                      "text-lg font-semibold",
                      result.equivalent ? "text-accent" : "text-danger",
                    )}
                  >
                    {t(result.equivalent ? "equivalent" : "notEquivalent")}
                  </p>
                  <p className="text-sm text-secondary">
                    {t("alphabet", {
                      symbols: result.alphabet.join(", ") || "∅",
                    })}
                  </p>
                  {result.counterexample && (
                    <>
                      <p className="text-sm">
                        {t("counterexample")}{" "}
                        <span className="font-mono">
                          {result.counterexample.join("") || "ε"}
                        </span>
                      </p>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <Trace
                          machine={state.request.machine}
                          word={result.counterexample}
                          title={t("machineA")}
                        />
                        {"other" in state.request && (
                          <Trace
                            machine={state.request.other}
                            word={result.counterexample}
                            title={t("machineB")}
                          />
                        )}
                      </div>
                    </>
                  )}
                </Section>
              )
            }
            if (op === "inclusion") {
              const result = value as {
                included: boolean
                counterexample: string[] | null
              }
              return (
                <Section title={t("op-inclusion")}>
                  <p
                    className={cn(
                      "text-lg font-semibold",
                      result.included ? "text-accent" : "text-danger",
                    )}
                  >
                    {t(result.included ? "included" : "notIncluded")}
                  </p>
                  {result.counterexample && (
                    <p className="text-sm">
                      {t("counterexample")}{" "}
                      <span className="font-mono">
                        {result.counterexample.join("") || "ε"}
                      </span>
                    </p>
                  )}
                </Section>
              )
            }
            if (op === "emptiness") {
              const result = value as {
                shortest: string[] | null
                analysis: { infinite: boolean }
              }
              return (
                <Section title={t("op-emptiness")}>
                  <p className="text-lg font-semibold">
                    {t(
                      result.shortest === null
                        ? "isEmpty"
                        : result.analysis.infinite
                          ? "isInfinite"
                          : "isFinite",
                    )}
                  </p>
                  {result.shortest && (
                    <p className="text-sm">
                      {t("shortest")}{" "}
                      <span className="font-mono">
                        {result.shortest.join("") || "ε"}
                      </span>
                    </p>
                  )}
                </Section>
              )
            }
            return (
              <Diagram machine={(value as { machine: Automaton }).machine} />
            )
          })()}
      </div>
    </div>
  )
}
