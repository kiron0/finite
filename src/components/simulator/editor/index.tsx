"use client"

import { Plus, X } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useEditorStore } from "@/stores/editor-store"
import { useMachineStore } from "@/stores/machine-store"
import type { AutomataState, MachineType } from "@/types/automata"
import { nanoid } from "nanoid"
import { useTranslations } from "next-intl"
import { useId, useState, type FormEvent } from "react"
import { FieldGroup } from "../panel"
import { ProjectTransfer } from "./project-transfer"

const types = [
  ["dfa", "DFA"],
  ["nfa", "NFA"],
  ["epsilon-nfa", "ε-NFA"],
] as const

function freeSpot(states: AutomataState[]) {
  for (let index = 0; ; index++) {
    const spot = {
      x: (index % 5) * 150,
      y: Math.floor(index / 5) * 130,
    }
    if (
      states.every(
        (state) =>
          Math.hypot(state.position.x - spot.x, state.position.y - spot.y) >=
          100,
      )
    )
      return spot
  }
}

export function Editor() {
  const t = useTranslations("editor")
  const id = useId()
  const machine = useMachineStore((state) => state.machine)
  const strict = useMachineStore((state) => state.strict)
  const setStrict = useMachineStore((state) => state.setStrict)
  const edit = useMachineStore((state) => state.edit)
  const setType = useMachineStore((state) => state.setType)
  const loadExample = useMachineStore((state) => state.loadExample)
  const [stateLabel, setStateLabel] = useState("")
  const [symbolInput, setSymbolInput] = useState("")
  const [from, setFrom] = useState("")
  const [to, setTo] = useState("")
  const [reading, setReading] = useState<string | null>(null)
  const source =
    machine.states.find((state) => state.id === from)?.id ??
    machine.states[0]?.id ??
    ""
  const destination =
    machine.states.find((state) => state.id === to)?.id ??
    machine.states[0]?.id ??
    ""
  const symbol =
    machine.type === "epsilon-nfa" && reading === ""
      ? null
      : reading && machine.alphabet.includes(reading)
        ? reading
        : (machine.alphabet[0] ??
          (machine.type === "epsilon-nfa" ? null : undefined))
  const duplicate = machine.transitions.some(
    (edge) =>
      edge.from === source && edge.to === destination && edge.symbol === symbol,
  )
  const newSymbol = symbolInput.normalize("NFC")
  const symbolTaken = machine.alphabet.includes(newSymbol)

  function addState(event: FormEvent) {
    event.preventDefault()
    const label = stateLabel.trim().normalize("NFC")
    if (!label || machine.states.length >= 500) return
    const id = nanoid()
    edit((previous) => ({
      ...previous,
      initialStateId: previous.initialStateId ?? id,
      states: [
        ...previous.states,
        {
          id,
          label,
          isAccepting: false,
          position: freeSpot(previous.states),
        },
      ],
    }))
    setStateLabel("")
    window.setTimeout(() => useEditorStore.getState().view?.fit(), 50)
  }

  function addSymbol(event: FormEvent) {
    event.preventDefault()
    if (!newSymbol.trim() || machine.alphabet.length >= 256 || symbolTaken)
      return
    edit((previous) => ({
      ...previous,
      alphabet: [...previous.alphabet, newSymbol],
    }))
    setSymbolInput("")
  }

  function addTransition(event: FormEvent) {
    event.preventDefault()
    if (
      !source ||
      !destination ||
      symbol === undefined ||
      duplicate ||
      machine.transitions.length >= 5000
    )
      return
    edit((previous) => ({
      ...previous,
      transitions: [
        ...previous.transitions,
        { id: nanoid(), from: source, to: destination, symbol },
      ],
    }))
  }

  return (
    <div className="flex flex-col gap-6 p-4">
      <FieldGroup label={t("type")}>
        <Select
          value={machine.type}
          onValueChange={(value) => setType(value as MachineType)}
        >
          <SelectTrigger
            id={`${id}-type`}
            aria-label={t("type")}
            className="w-full"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {types.map(([key, label]) => (
              <SelectItem key={key} value={key}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {machine.type === "dfa" && (
          <Label
            htmlFor={`${id}-strict`}
            className="flex items-center gap-2 py-0.5 text-sm font-normal text-secondary"
          >
            <Checkbox
              id={`${id}-strict`}
              checked={strict}
              onCheckedChange={(value) => setStrict(value === true)}
            />
            {t("strict")}
          </Label>
        )}
        <Button
          type="button"
          size="sm"
          className="w-full"
          onClick={() => loadExample(machine.type)}
        >
          {t("loadExample")}
        </Button>
      </FieldGroup>

      <FieldGroup label={t("alphabet")}>
        {machine.alphabet.length > 0 && (
          <ul className="flex flex-wrap gap-1.5">
            {machine.alphabet.map((token) => (
              <li key={token} className="max-w-full">
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  className="group h-7 max-w-full gap-1 ps-2.5 pe-1.5 font-mono text-sm font-normal hover:border-danger/40 hover:bg-surface hover:text-danger"
                  aria-label={t("removeSymbol", { symbol: token })}
                  onClick={() =>
                    edit((previous) => ({
                      ...previous,
                      alphabet: previous.alphabet.filter(
                        (item) => item !== token,
                      ),
                      transitions: previous.transitions.filter(
                        (item) => item.symbol !== token,
                      ),
                    }))
                  }
                >
                  <span className="truncate">{token}</span>
                  <X
                    aria-hidden="true"
                    className="size-3.5 text-secondary group-hover:text-danger"
                  />
                </Button>
              </li>
            ))}
          </ul>
        )}
        <form className="flex gap-2" onSubmit={addSymbol}>
          <Input
            className="h-8 font-mono placeholder:font-sans"
            name="alphabet-symbol"
            value={symbolInput}
            onChange={(event) => setSymbolInput(event.target.value)}
            maxLength={256}
            aria-label={t("symbol")}
            placeholder={t("symbol")}
          />
          <Button
            type="submit"
            size="icon-sm"
            aria-label={t("add")}
            title={t("add")}
            disabled={!symbolInput.trim() || symbolTaken}
          >
            <Plus />
          </Button>
        </form>
      </FieldGroup>

      <FieldGroup label={t("states")}>
        <form className="flex gap-2" onSubmit={addState}>
          <Input
            className="h-8 font-mono placeholder:font-sans"
            name="new-state"
            value={stateLabel}
            onChange={(event) => setStateLabel(event.target.value)}
            maxLength={160}
            aria-label={t("newState")}
            placeholder={t("newState")}
          />
          <Button
            type="submit"
            size="icon-sm"
            aria-label={t("add")}
            title={t("add")}
            disabled={!stateLabel.trim()}
          >
            <Plus />
          </Button>
        </form>
        {machine.states.length ? (
          <RadioGroup
            value={machine.initialStateId ?? ""}
            aria-label={t("start")}
            onValueChange={(value) =>
              edit((previous) => ({ ...previous, initialStateId: value }))
            }
            className="gap-0"
          >
            <ul
              className="divide-y overflow-hidden rounded-lg border bg-surface"
              aria-label={t("states")}
            >
              {machine.states.map((state) => (
                <li key={state.id} className="grid gap-1.5 p-2">
                  <div className="flex items-center gap-1">
                    <Input
                      className="h-8 border-transparent font-mono shadow-none hover:border-input focus-visible:border-ring"
                      value={state.label}
                      maxLength={160}
                      aria-label={t("renameState", { state: state.label })}
                      onChange={(event) => {
                        const label = event.target.value
                        edit(
                          (previous) => ({
                            ...previous,
                            states: previous.states.map((item) =>
                              item.id === state.id ? { ...item, label } : item,
                            ),
                          }),
                          true,
                          `rename:${state.id}`,
                        )
                      }}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      className="text-secondary hover:text-danger"
                      aria-label={t("removeState", { state: state.label })}
                      title={t("removeState", { state: state.label })}
                      onClick={() =>
                        edit((previous) => ({
                          ...previous,
                          initialStateId:
                            previous.initialStateId === state.id
                              ? null
                              : previous.initialStateId,
                          states: previous.states.filter(
                            (item) => item.id !== state.id,
                          ),
                          transitions: previous.transitions.filter(
                            (item) =>
                              item.from !== state.id && item.to !== state.id,
                          ),
                        }))
                      }
                    >
                      <X />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 px-1 text-xs text-secondary">
                    <Label className="flex items-center gap-1.5 font-normal">
                      <RadioGroupItem
                        value={state.id}
                        aria-label={t("startFor", { state: state.label })}
                      />
                      {t("start")}
                    </Label>
                    <Label className="flex items-center gap-1.5 font-normal">
                      <Checkbox
                        checked={state.isAccepting}
                        onCheckedChange={(checked) =>
                          edit((previous) => ({
                            ...previous,
                            states: previous.states.map((item) =>
                              item.id === state.id
                                ? { ...item, isAccepting: checked === true }
                                : item,
                            ),
                          }))
                        }
                        aria-label={t("acceptingFor", { state: state.label })}
                      />
                      {t("accepting")}
                    </Label>
                  </div>
                </li>
              ))}
            </ul>
          </RadioGroup>
        ) : (
          <p className="text-sm text-secondary">{t("empty")}</p>
        )}
      </FieldGroup>

      <FieldGroup label={t("transitions")}>
        <form onSubmit={addTransition} className="grid gap-2">
          <div className="grid grid-cols-3 gap-2 *:min-w-0">
            <div className="grid gap-1">
              <Label
                htmlFor={`${id}-from`}
                className="text-xs font-normal text-secondary"
              >
                {t("source")}
              </Label>
              <Select name="from" value={source} onValueChange={setFrom}>
                <SelectTrigger
                  id={`${id}-from`}
                  size="sm"
                  className="w-full px-2 font-mono"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {machine.states.map((state) => (
                    <SelectItem
                      key={state.id}
                      value={state.id}
                      className="font-mono"
                    >
                      {state.label || "∅"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-1">
              <Label
                htmlFor={`${id}-symbol`}
                className="text-xs font-normal text-secondary"
              >
                {t("symbol")}
              </Label>
              <Select
                name="symbol"
                value={
                  symbol === null
                    ? "epsilon"
                    : symbol === undefined
                      ? ""
                      : `symbol:${symbol}`
                }
                onValueChange={(value) =>
                  setReading(value === "epsilon" ? "" : value.slice(7))
                }
              >
                <SelectTrigger
                  id={`${id}-symbol`}
                  size="sm"
                  className="w-full px-2 font-mono"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {machine.type === "epsilon-nfa" && (
                    <SelectItem value="epsilon" className="font-mono">
                      ε
                    </SelectItem>
                  )}
                  {machine.alphabet.map((token) => (
                    <SelectItem
                      key={token}
                      value={`symbol:${token}`}
                      className="font-mono"
                    >
                      {token}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-1">
              <Label
                htmlFor={`${id}-to`}
                className="text-xs font-normal text-secondary"
              >
                {t("destination")}
              </Label>
              <Select name="to" value={destination} onValueChange={setTo}>
                <SelectTrigger
                  id={`${id}-to`}
                  size="sm"
                  className="w-full px-2 font-mono"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {machine.states.map((state) => (
                    <SelectItem
                      key={state.id}
                      value={state.id}
                      className="font-mono"
                    >
                      {state.label || "∅"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <Button
            type="submit"
            size="sm"
            className="w-full"
            disabled={
              !source || !destination || symbol === undefined || duplicate
            }
          >
            <Plus />
            {t("addTransition")}
          </Button>
          {duplicate && (from || to || reading !== null) && (
            <p className="text-xs text-secondary">{t("duplicate")}</p>
          )}
        </form>
      </FieldGroup>

      <ProjectTransfer />
    </div>
  )
}
