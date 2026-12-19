"use client"

import { MathExpression } from "@/components/common/math"
import { Download } from "@/components/icons"
import { Button } from "@/components/ui/button"
import {
  formalDefinition,
  formalLatex,
  formalMarkdown,
  formalText,
} from "@/lib/automata/serializers"
import { cn } from "@/lib/utils"
import { useMachineStore } from "@/stores/machine-store"
import { copyText } from "@/utils/clipboard"
import { downloadText, fileName } from "@/utils/download"
import { useTranslations } from "next-intl"
import { useMemo, useState } from "react"

export function FormalDefinition() {
  const t = useTranslations("formal")
  const machine = useMachineStore((state) => state.machine)
  const definition = useMemo(() => formalDefinition(machine), [machine])
  const [copied, setCopied] = useState<string | null>(null)
  const set = (items: string[]) => `{${items.join(", ")}}`
  async function copy(kind: "text" | "latex" | "markdown") {
    const text =
      kind === "text"
        ? formalText(machine)
        : kind === "latex"
          ? formalLatex(machine)
          : formalMarkdown(machine)
    if (await copyText(text)) {
      setCopied(kind)
      window.setTimeout(() => setCopied(null), 1500)
    }
  }
  const rows = [
    ["Q", set(definition.states), t("q")],
    ["Σ", set(definition.alphabet), t("sigma")],
    ["q₀", definition.start ?? "∅", t("start")],
    ["F", set(definition.accepting), t("final")],
  ] as const
  const target = (to: string[]) =>
    machine.type === "dfa" && to.length === 1
      ? to[0]
      : to.length
        ? set(to)
        : "∅"
  return (
    <div className="space-y-3 text-sm">
      <MathExpression source={String.raw`M = (Q, \Sigma, \delta, q_0, F)`} />
      <dl className="grid gap-2">
        {rows.map(([name, value, about]) => (
          <div key={name} className="rounded-lg border bg-surface p-2.5">
            <div className="flex gap-3 font-mono">
              <dt className="w-6 shrink-0 text-secondary">{name}</dt>
              <dd className="min-w-0 break-words">{value}</dd>
            </div>
            <p className="mt-1 text-xs text-secondary">{about}</p>
          </div>
        ))}
        <div className="rounded-lg border bg-surface p-2.5">
          <div className="flex gap-3 font-mono">
            <dt className="w-6 shrink-0 text-secondary">δ</dt>
            <dd className="min-w-0 flex-1">
              {definition.delta.length ? (
                <ul className="max-h-60 space-y-0.5 overflow-auto">
                  {definition.delta.map((entry, i) => (
                    <li
                      key={i}
                      className={cn(
                        "break-words",
                        entry.problem === "conflict" && "text-danger",
                        entry.problem === "missing" &&
                          "text-amber-700 dark:text-amber-300",
                      )}
                    >
                      δ({entry.from}, {entry.symbol}) = {target(entry.to)}
                      {entry.problem && (
                        <span className="ms-2 font-sans text-xs">
                          {t(entry.problem)}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <span className="text-secondary">∅</span>
              )}
            </dd>
          </div>
          <p className="mt-1 text-xs text-secondary">
            {t(
              machine.type === "dfa"
                ? "deltaDfa"
                : machine.type === "nfa"
                  ? "deltaNfa"
                  : "deltaEpsilon",
            )}
          </p>
        </div>
      </dl>
      <div className="flex flex-wrap gap-2">
        {(["text", "latex", "markdown"] as const).map((kind) => (
          <Button
            key={kind}
            type="button"
            size="xs"
            variant="outline"
            onClick={() => void copy(kind)}
          >
            {copied === kind ? t("copied") : t(`copy-${kind}`)}
          </Button>
        ))}
        <Button
          type="button"
          size="xs"
          variant="outline"
          onClick={() =>
            downloadText(
              formalText(machine),
              fileName(`${machine.name}-delta`, "txt"),
              "text/plain",
            )
          }
        >
          <Download />
          {t("export")}
        </Button>
      </div>
    </div>
  )
}
