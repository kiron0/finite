"use client"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { simulate } from "@/lib/automata/engine/simulate"
import { cn } from "@/lib/utils"
import { useMachineStore } from "@/stores/machine-store"
import { useTranslations } from "next-intl"
import { useState } from "react"
import { PanelSection } from "../panel"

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
    <PanelSection title={t("title")}>
      <div className="space-y-3">
        <label
          className="block text-sm text-secondary"
          htmlFor="finit-batch-words"
        >
          {t("help")}
        </label>
        <Textarea
          id="finit-batch-words"
          className="block w-full font-mono text-sm"
          rows={4}
          value={input}
          maxLength={20001}
          onChange={(event) => {
            setInput(event.target.value)
            setAnswers(null)
          }}
        />
        {!withinLimits && <p className="text-sm text-danger">{t("limit")}</p>}
        {!valid && <p className="text-xs text-secondary">{t("needsValid")}</p>}
        <Button
          type="button"
          size="sm"
          onClick={run}
          disabled={!valid || !withinLimits}
        >
          {t("run")}
        </Button>
        {rows && (
          <div className="max-h-64 overflow-auto rounded-lg border bg-surface">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">{t("title")}</caption>
              <thead className="sticky top-0 bg-surface text-xs">
                <tr className="border-b">
                  <th className="px-3 py-2">{t("word")}</th>
                  <th className="px-3 py-2">{t("result")}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, index) => (
                  <tr key={index} className="border-b last:border-b-0">
                    <td className="px-3 py-1.5 font-mono break-all whitespace-pre-wrap">
                      {row.word || "ε"}
                    </td>
                    <td
                      className={cn(
                        "px-3 py-1.5",
                        row.status === "accepted"
                          ? "text-accent"
                          : "text-danger",
                      )}
                    >
                      {t(row.status)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </PanelSection>
  )
}
