"use client"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { simulate } from "@/lib/automata/engine/simulate"
import { useMachineStore } from "@/stores/machine-store"
import { useTranslations } from "next-intl"
import { useState } from "react"

type Row = {
  word: string
  status: "accepted" | "rejected" | "invalid" | "limit-exceeded"
}

export function Batch({
  valid,
  tokenMode,
}: {
  valid: boolean
  tokenMode: boolean
}) {
  const t = useTranslations("batch")
  const machine = useMachineStore((state) => state.machine)
  const strict = useMachineStore((state) => state.strict)
  const revision = useMachineStore((state) => state.revision)
  const [input, setInput] = useState("101\n10\nε")
  const [answers, setAnswers] = useState<{
    revision: number
    tokenMode: boolean
    rows: Row[]
  } | null>(null)
  const words = input.split(/\r?\n/u)
  const withinLimits =
    words.length <= 100 &&
    input.length <= 20000 &&
    words.length * Math.max(1, machine.states.length) <= 10000
  const rows =
    answers?.revision === revision && answers.tokenMode === tokenMode
      ? answers.rows
      : null
  function run() {
    if (!withinLimits || !valid) return
    const rows: Row[] = words.map((word) => {
      const input = word === "ε" ? "" : word
      const { status } = simulate(machine, input, {
        strict,
        mode: tokenMode ? "token" : "character",
        maxOperations: 25000,
      })
      return {
        word,
        status:
          status === "accepted" ||
          status === "rejected" ||
          status === "limit-exceeded"
            ? status
            : "invalid",
      }
    })
    setAnswers({ revision, tokenMode, rows })
  }
  return (
    <details className="rounded-xl border border-border bg-surface">
      <summary className="cursor-pointer px-4 py-3 font-medium">
        {t("title")}
      </summary>
      <div className="space-y-3 border-t border-border p-4">
        <label
          className="block text-sm text-secondary"
          htmlFor="finit-batch-words"
        >
          {t("help")}
        </label>
        <Textarea
          id="finit-batch-words"
          className="block w-full rounded-md border border-border bg-background px-3 py-2 font-mono text-sm"
          rows={4}
          value={input}
          maxLength={20001}
          onChange={(event) => {
            setInput(event.target.value)
            setAnswers(null)
          }}
        />
        {!withinLimits && <p className="text-sm text-danger">{t("limit")}</p>}
        <Button type="button" onClick={run} disabled={!valid || !withinLimits}>
          {t("run")}
        </Button>
        {rows && (
          <div className="max-h-64 overflow-auto">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">{t("title")}</caption>
              <thead>
                <tr className="border-b border-border">
                  <th className="py-2">{t("word")}</th>
                  <th className="py-2">{t("result")}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, index) => (
                  <tr key={index} className="border-b border-border">
                    <td className="py-2 font-mono break-all whitespace-pre-wrap">
                      {row.word || "ε"}
                    </td>
                    <td className="py-2">{t(row.status)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </details>
  )
}
