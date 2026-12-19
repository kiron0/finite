"use client"

import { Button } from "@/components/ui/button"
import { useMachineStore } from "@/stores/machine-store"
import type { MachineType } from "@/types/automata"
import { nanoid } from "nanoid"
import { useTranslations } from "next-intl"
import { useId, useState, type FormEvent } from "react"
import { ProjectTransfer } from "./project-transfer"

const field =
  "min-h-10 w-full min-w-0 rounded-md border border-border bg-background px-2 py-1.5 text-sm"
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
    <div className="space-y-6 p-4">
      <div className="grid gap-2">
        <label htmlFor={`${id}-type`} className="text-sm font-medium">
          {t("type")}
        </label>
        <select
          id={`${id}-type`}
          className={field}
          value={machine.type}
          onChange={(event) => setType(event.target.value as MachineType)}
        >
          {types.map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
        {machine.type === "dfa" && (
          <label className="flex items-center gap-2 text-sm text-secondary">
            <input
              type="checkbox"
              checked={strict}
              onChange={(event) => setStrict(event.target.checked)}
              className="size-4 accent-accent"
            />
            {t("strict")}
          </label>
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
              className="min-h-8 px-2 font-mono"
              aria-label={t("removeSymbol", { symbol: token })}
              onClick={() =>
                edit((previous) => ({
                  ...previous,
                  alphabet: previous.alphabet.filter((item) => item !== token),
                }))
              }
            >
              {token} <span aria-hidden="true">×</span>
            </Button>
          ))}
        </div>
        <form
          className="grid grid-cols-[minmax(0,1fr)_auto] gap-2"
          onSubmit={addSymbol}
        >
          <input
            className={field}
            value={symbolInput}
            onChange={(event) => setSymbolInput(event.target.value)}
            maxLength={256}
            aria-label={t("symbol")}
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
          <input
            className={field}
            value={stateLabel}
            onChange={(event) => setStateLabel(event.target.value)}
            maxLength={160}
            aria-label={t("newState")}
          />
          <Button type="submit" disabled={!stateLabel.trim()}>
            {t("add")}
          </Button>
        </form>
        <ul className="divide-y divide-border" aria-label={t("states")}>
          {machine.states.map((state) => (
            <li
              key={state.id}
              className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-1 py-2"
            >
              <input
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
                className="min-h-9 px-2"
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
                      (item) => item.from !== state.id && item.to !== state.id,
                    ),
                  }))
                }
              >
                ×
              </Button>
              <div className="col-span-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-secondary">
                <label className="flex items-center gap-1">
                  <input
                    type="radio"
                    className="accent-accent"
                    name={`${id}-start`}
                    checked={machine.initialStateId === state.id}
                    onChange={() =>
                      edit((previous) => ({
                        ...previous,
                        initialStateId: state.id,
                      }))
                    }
                    aria-label={t("startFor", { state: state.label })}
                  />
                  {t("start")}
                </label>
                <label className="flex items-center gap-1">
                  <input
                    type="checkbox"
                    className="accent-accent"
                    checked={state.isAccepting}
                    onChange={() =>
                      edit((previous) => ({
                        ...previous,
                        states: previous.states.map((item) =>
                          item.id === state.id
                            ? { ...item, isAccepting: !item.isAccepting }
                            : item,
                        ),
                      }))
                    }
                    aria-label={t("acceptingFor", { state: state.label })}
                  />
                  {t("accepting")}
                </label>
              </div>
            </li>
          ))}
        </ul>
      </section>
      <section className="space-y-2">
        <h3 className="font-medium">{t("transitions")}</h3>
        <form onSubmit={addTransition} className="grid gap-2">
          <label className="grid gap-1 text-sm">
            {t("source")}
            <select
              className={field}
              value={source}
              onChange={(event) => setFrom(event.target.value)}
            >
              {machine.states.map((state) => (
                <option key={state.id} value={state.id}>
                  {state.label}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 text-sm">
            {t("symbol")}
            <select
              className={field}
              value={symbol ?? ""}
              onChange={(event) => setReading(event.target.value)}
            >
              {machine.type === "epsilon-nfa" && <option value="">ε</option>}
              {machine.alphabet.map((token) => (
                <option key={token} value={token}>
                  {token}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 text-sm">
            {t("destination")}
            <select
              className={field}
              value={destination}
              onChange={(event) => setTo(event.target.value)}
            >
              {machine.states.map((state) => (
                <option key={state.id} value={state.id}>
                  {state.label}
                </option>
              ))}
            </select>
          </label>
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
