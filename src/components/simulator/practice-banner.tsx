"use client"

import { GraduationCap, X } from "@/components/icons"
import { CheckResult } from "@/components/playground/check-result"
import { Button } from "@/components/ui/button"
import { findProblem } from "@/data/problems"
import { keep } from "@/hooks/use-kept-state"
import { Link } from "@/i18n/navigation"
import { verifySolution } from "@/lib/automata/verify"
import { useEditorStore } from "@/stores/editor-store"
import { useMachineStore } from "@/stores/machine-store"
import { usePreferences } from "@/stores/preferences-store"
import { useTranslations } from "next-intl"
import { useState } from "react"

export function PracticeBanner() {
  const t = useTranslations("playground")
  const machineId = useMachineStore((state) => state.machine.id)
  const id = useEditorStore((state) =>
    state.practiceMachine === machineId ? state.practiceId : null,
  )
  const setPractice = useEditorStore((state) => state.setPractice)
  const solve = usePreferences((state) => state.solve)
  const revision = useMachineStore((state) => state.revision)
  const [check, setCheck] = useState<{
    revision: number
    result: ReturnType<typeof verifySolution>
  } | null>(null)
  const result = check?.revision === revision ? check.result : null
  const problem = findProblem(id)
  if (!problem) return null
  return (
    <div className="max-h-[30%] shrink-0 space-y-2 overflow-y-auto overscroll-contain border-b bg-highlight/50 px-4 py-3 text-sm">
      <div className="flex flex-wrap items-center gap-2">
        <GraduationCap className="size-4 text-accent" aria-hidden="true" />
        <p className="min-w-0 flex-1 max-lg:basis-3/4">
          <span className="font-medium">
            {t(`items.${problem.id}.title`)}:{" "}
          </span>
          <span className="text-secondary">
            {t(`items.${problem.id}.statement`)}
          </span>
        </p>
        <Button
          size="sm"
          variant="default"
          onClick={() => {
            const outcome = verifySolution(
              useMachineStore.getState().machine,
              problem,
            )
            setCheck({ revision, result: outcome })
            if (outcome.status === "correct") solve(problem.id)
          }}
        >
          {t("check")}
        </Button>
        <Button size="sm" variant="ghost" asChild>
          <Link
            href="/playground"
            onClick={() => keep("playground.selected", problem.id)}
          >
            {t("allProblems")}
          </Link>
        </Button>
        <Button
          size="icon-sm"
          variant="ghost"
          aria-label={t("exit")}
          title={t("exit")}
          onClick={() => setPractice(null)}
        >
          <X />
        </Button>
      </div>
      {result && <CheckResult result={result} hidden={problem.hidden.length} />}
    </div>
  )
}
