"use client"

import { Check, X } from "@/components/icons"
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
      <ul className="space-y-1 text-xs">
        {result.samples.map((sample, i) => {
          const passed = sample.actual === sample.expected
          return (
            <li
              key={i}
              className={cn(
                "flex items-center gap-2",
                passed ? "text-secondary" : "text-danger",
              )}
            >
              {passed ? (
                <Check aria-hidden="true" className="size-3.5 text-accent" />
              ) : (
                <X aria-hidden="true" className="size-3.5" />
              )}
              <span className="min-w-8 font-mono text-foreground">
                {sample.input.join("") || "ε"}
              </span>
              <span>
                {t(sample.expected ? "shouldAccept" : "shouldReject")}
                {!passed && ` · ${t("failed")}`}
              </span>
            </li>
          )
        })}
      </ul>
      <p className="text-xs text-secondary">
        {t("hidden", { passed: result.hiddenPassed, total: hidden })}
      </p>
      <p className="text-xs text-secondary">{t("exactNote")}</p>
    </div>
  )
}
