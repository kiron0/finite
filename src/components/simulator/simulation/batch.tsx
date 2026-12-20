"use client"

import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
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
        <Label
          className="block text-sm font-normal text-secondary"
          htmlFor="finite-batch-words"
        >
          {t("help")}
        </Label>
        <Textarea
          id="finite-batch-words"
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
            <Table>
              <TableCaption className="sr-only">{t("title")}</TableCaption>
              <TableHeader className="sticky top-0 bg-surface text-xs">
                <TableRow className="border-b">
                  <TableHead className="px-3 py-2">{t("word")}</TableHead>
                  <TableHead className="px-3 py-2">{t("result")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((row, index) => (
                  <TableRow key={index} className="border-b last:border-b-0">
                    <TableCell className="px-3 py-1.5 font-mono break-all whitespace-pre-wrap">
                      {row.word || "ε"}
                    </TableCell>
                    <TableCell
                      className={cn(
                        "px-3 py-1.5",
                        row.status === "accepted"
                          ? "text-accent"
                          : "text-danger",
                      )}
                    >
                      {t(row.status)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </PanelSection>
  )
}
