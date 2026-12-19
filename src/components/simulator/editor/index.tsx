"use client"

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
import { useMachineStore } from "@/stores/machine-store"
import type { MachineType } from "@/types/automata"
import { X } from "lucide-react"
import { nanoid } from "nanoid"
import { useTranslations } from "next-intl"
import { useId, useState, type FormEvent } from "react"
import { ProjectTransfer } from "./project-transfer"

const field =
  "min-h-9 w-full min-w-0 rounded-md border border-input bg-paper px-2 py-1.5 text-sm"
const types = [
  ["dfa", "DFA"],
  ["nfa", "NFA"],
  ["epsilon-nfa", "ε-NFA"],
] as const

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
  const [reading, setReading] = useState("")
  const source =
    machine.states.find((state) => state.id === from)?.id ??
    machine.states[0]?.id ??
    ""
  const destination =
    machine.states.find((state) => state.id === to)?.id ??
    machine.states[0]?.id ??
    ""
  const read =
    reading && machine.alphabet.includes(reading)
      ? reading
      : machine.alphabet[0]
  const symbol = machine.type === "epsilon-nfa" && reading === "" ? null : read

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
          position: {
            x: (previous.states.length % 5) * 150,
            y: 65 + Math.floor(previous.states.length / 5) * 120,
          },
        },
      ],
    }))
    setStateLabel("")
  }

  function addSymbol(event: FormEvent) {
    event.preventDefault()
    const symbol = symbolInput.normalize("NFC")
    if (
      !symbol.trim() ||
      machine.alphabet.length >= 256 ||
      machine.alphabet.includes(symbol)
    )
      return
    edit((previous) => ({
      ...previous,
      alphabet: [...previous.alphabet, symbol],
    }))
    setSymbolInput("")
  }

  function addTransition(event: FormEvent) {
    event.preventDefault()
    if (
      !source ||
      !destination ||
      symbol === undefined ||
      machine.transitions.length >= 5000
    )
      return
    const id = nanoid()
    edit((previous) => ({
      ...previous,
      transitions: [
        ...previous.transitions,
        { id, from: source, to: destination, symbol },
      ],
    }))
  }

  return (
    <div className="divide-y divide-border px-4 text-sm [&_button[data-size=lg]]:h-9 [&>*]:py-4">
      <div className="grid gap-2">
        <Label htmlFor={`${id}-type`} className="text-sm font-medium">
          {t("type")}
        </Label>
        <Select
          value={machine.type}
          onValueChange={(value) => setType(value as MachineType)}
        >
          <SelectTrigger id={`${id}-type`} className="w-full">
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
            className="flex items-center gap-2 text-sm text-secondary"
          >
            <Checkbox
              id={`${id}-strict`}
              checked={strict}
              onCheckedChange={(value) => setStrict(value === true)}
            />
            {t("strict")}
          </Label>
        )}
        <Button type="button" onClick={() => loadExample(machine.type)}>
          {t("loadExample")}
        </Button>
      </div>
      <section className="space-y-2">
        <h3 className="font-medium">{t("alphabet")}</h3>
        <div className="flex flex-wrap gap-1.5">
          {machine.alphabet.map((token) => (
            <Button
              key={token}
              type="button"
              className="h-9 max-w-full px-3 font-mono"
              aria-label={t("removeSymbol", { symbol: token })}
              onClick={() =>
                edit((previous) => ({
                  ...previous,
                  alphabet: previous.alphabet.filter((item) => item !== token),
                }))
              }
            >
              <span className="truncate">{token}</span>
              <X aria-hidden="true" />
            </Button>
          ))}
        </div>
        <form
          className="grid grid-cols-[minmax(0,1fr)_auto] gap-2"
          onSubmit={addSymbol}
        >
          <Input
            className={field}
            value={symbolInput}
            onChange={(event) => setSymbolInput(event.target.value)}
            maxLength={256}
            aria-label={t("symbol")}
            placeholder={t("symbol")}
          />
          <Button
            type="submit"
            disabled={
              !symbolInput.trim() ||
              machine.alphabet.includes(symbolInput.normalize("NFC"))
            }
          >
            {t("add")}
          </Button>
        </form>
      </section>
      <section className="space-y-2">
        <h3 className="font-medium">{t("states")}</h3>
        <form
          className="grid grid-cols-[minmax(0,1fr)_auto] gap-2"
          onSubmit={addState}
        >
          <Input
            className={field}
            value={stateLabel}
            onChange={(event) => setStateLabel(event.target.value)}
            maxLength={160}
            aria-label={t("newState")}
            placeholder={t("newState")}
          />
          <Button type="submit" disabled={!stateLabel.trim()}>
            {t("add")}
          </Button>
        </form>
        <RadioGroup
          value={machine.initialStateId ?? ""}
          aria-label={t("start")}
          onValueChange={(value) =>
            edit((previous) => ({ ...previous, initialStateId: value }))
          }
        >
          <ul className="divide-y divide-border" aria-label={t("states")}>
            {machine.states.map((state) => (
              <li
                key={state.id}
                className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-1 py-2"
              >
                <Input
                  className={field}
                  value={state.label}
                  maxLength={160}
                  aria-label={t("renameState", { state: state.id })}
                  onChange={(event) => {
                    const label = event.target.value
                    edit((previous) => ({
                      ...previous,
                      states: previous.states.map((item) =>
                        item.id === state.id ? { ...item, label } : item,
                      ),
                    }))
                  }}
                />
                <Button
                  type="button"
                  className="h-9 px-2"
                  aria-label={t("removeState", { state: state.label })}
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
                  <X aria-hidden="true" />
                </Button>
                <div className="col-span-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-secondary">
                  <Label className="flex items-center gap-1">
                    <RadioGroupItem
                      value={state.id}
                      aria-label={t("startFor", { state: state.label })}
                    />
                    {t("start")}
                  </Label>
                  <Label className="flex items-center gap-1">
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
      </section>
      <section className="space-y-2">
        <h3 className="font-medium">{t("transitions")}</h3>
        <form
          onSubmit={addTransition}
          className="grid grid-cols-3 gap-2 [&>button]:col-span-full [&>div]:min-w-0"
        >
          <div className="grid gap-1.5">
            <Label htmlFor={`${id}-from`}>{t("source")}</Label>
            <Select value={source} onValueChange={setFrom}>
              <SelectTrigger id={`${id}-from`} className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {machine.states.map((state) => (
                  <SelectItem key={state.id} value={state.id}>
                    {state.label || "∅"}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor={`${id}-symbol`}>{t("symbol")}</Label>
            <Select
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
              <SelectTrigger id={`${id}-symbol`} className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {machine.type === "epsilon-nfa" && (
                  <SelectItem value="epsilon">ε</SelectItem>
                )}
                {machine.alphabet.map((token) => (
                  <SelectItem key={token} value={`symbol:${token}`}>
                    {token || "∅"}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor={`${id}-to`}>{t("destination")}</Label>
            <Select value={destination} onValueChange={setTo}>
              <SelectTrigger id={`${id}-to`} className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {machine.states.map((state) => (
                  <SelectItem key={state.id} value={state.id}>
                    {state.label || "∅"}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button
            type="submit"
            disabled={!source || !destination || symbol === undefined}
          >
            {t("addTransition")}
          </Button>
        </form>
      </section>
      <ProjectTransfer />
    </div>
  )
}
