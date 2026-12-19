"use client"

import type { verifySolution } from "@/lib/automata/verify"
import { cn } from "@/lib/utils"
import { useTranslations } from "next-intl"

export function CheckResult({
  result,
  hidden,
}: {
  result: ReturnType<typeof verifySolution>
  hidden: number
}) {
  const t = useTranslations("playground")
  return (
    <div
      role="status"
      className="space-y-2 rounded-lg border bg-surface p-3 text-sm"
    >
      <p
        className={cn(
          "font-semibold",
          result.status === "correct" ? "text-accent" : "text-danger",
        )}
      >
        {t(`result-${result.status}`)}
      </p>
      {result.status === "wrong" && result.counterexample && (
        <p>
          {t(result.shouldAccept ? "counterAccept" : "counterReject", {
            word: result.counterexample.join("") || "ε",
          })}
        </p>
      )}
      <ul className="space-y-0.5 text-xs text-secondary">
        {result.samples.map((sample, i) => (
          <li
            key={i}
            className={sample.actual === sample.expected ? "" : "text-danger"}
          >
            <span className="font-mono">{sample.input.join("") || "ε"}</span> —{" "}
            {t(sample.expected ? "shouldAccept" : "shouldReject")}
            {sample.actual !== sample.expected && ` · ${t("failed")}`}
          </li>
        ))}
      </ul>
      <p className="text-xs text-secondary">
        {t("hidden", { passed: result.hiddenPassed, total: hidden })}
      </p>
      <p className="text-xs text-secondary">{t("exactNote")}</p>
    </div>
  )
}
