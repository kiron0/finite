"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { parseProject } from "@/lib/automata/validation/schema"
import { useMachineStore } from "@/stores/machine-store"
import type { AutomatonProject } from "@/types/automata"
import { useTranslations } from "next-intl"
import { useRef, useState } from "react"

export function ProjectTransfer() {
  const t = useTranslations("project")
  const picker = useRef<HTMLInputElement>(null)
  const machine = useMachineStore((state) => state.machine)
  const edit = useMachineStore((state) => state.edit)
  const [state, setState] = useState<
    | "size"
    | "syntax"
    | "schema"
    | "references"
    | "loaded"
    | "saved"
    | "reading"
    | null
  >(null)
  const [draft, setDraft] = useState<AutomatonProject | null>(null)

  async function open(file: File) {
    setDraft(null)
    if (file.size > 5_000_000) {
      setState("size")
      return
    }
    setState("reading")
    try {
      const result = parseProject(await file.text())
      if (result.ok) {
        setState(null)
        setDraft(result.project)
      } else {
        setState(result.code)
      }
    } catch {
      setState("syntax")
    }
  }

  function download() {
    const now = new Date().toISOString()
    const value: AutomatonProject = {
      schemaVersion: 1,
      machine,
      createdAt: now,
      updatedAt: now,
    }
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(value, null, 2)], { type: "application/json" }),
    )
    const anchor = document.createElement("a")
    anchor.href = url
    anchor.download = "finit-machine.json"
    anchor.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    setState("saved")
  }

  return (
    <section className="grid gap-2" aria-label={t("files")}>
      <h3 className="font-medium">{t("files")}</h3>
      <div className="flex flex-wrap gap-2">
        <Input
          ref={picker}
          type="file"
          accept=".json,application/json"
          hidden
          onChange={(event) => {
            const file = event.target.files?.[0]
            event.target.value = ""
            if (file) void open(file)
          }}
        />
        <Button
          type="button"
          onClick={() => picker.current?.click()}
          disabled={state === "reading"}
        >
          {t("import")}
        </Button>
        <Button type="button" onClick={download}>
          {t("export")}
        </Button>
      </div>
      {draft && (
        <div className="rounded-lg border border-border p-3">
          <p className="text-sm break-words">
            {t("preview", {
              name: draft.machine.name,
              count: draft.machine.states.length,
            })}
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Button
              type="button"
              onClick={() => {
                edit(() => draft.machine)
                setDraft(null)
                setState("loaded")
              }}
            >
              {t("open")}
            </Button>
            <Button type="button" onClick={() => setDraft(null)}>
              {t("cancel")}
            </Button>
          </div>
        </div>
      )}
      {state && (
        <p className="text-sm text-secondary" aria-live="polite">
          {t(state)}
        </p>
      )}
    </section>
  )
}
