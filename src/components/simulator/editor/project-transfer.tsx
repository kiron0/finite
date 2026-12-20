"use client"

import { Download, Upload } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useMachineName } from "@/hooks/use-machine-name"
import { parseProject } from "@/lib/automata/validation/schema"
import { useMachineStore } from "@/stores/machine-store"
import type { AutomatonProject } from "@/types/automata"
import { useTranslations } from "next-intl"
import { useRef, useState } from "react"
import { FieldGroup } from "../panel"

export function ProjectTransfer() {
  const t = useTranslations("project")
  const machineName = useMachineName()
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
    anchor.download = "finite-machine.json"
    anchor.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    setState("saved")
  }

  return (
    <FieldGroup label={t("files")}>
      <div className="grid grid-cols-2 gap-2">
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
          size="sm"
          onClick={() => picker.current?.click()}
          disabled={state === "reading"}
        >
          <Upload />
          {t("import")}
        </Button>
        <Button type="button" size="sm" onClick={download}>
          <Download />
          {t("export")}
        </Button>
      </div>
      {draft && (
        <div className="rounded-lg border bg-surface p-3">
          <p className="text-sm break-words">
            {t("preview", {
              name: machineName(draft.machine),
              count: draft.machine.states.length,
            })}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              variant="default"
              onClick={() => {
                edit(() => draft.machine)
                setDraft(null)
                setState("loaded")
              }}
            >
              {t("open")}
            </Button>
            <Button type="button" size="sm" onClick={() => setDraft(null)}>
              {t("cancel")}
            </Button>
          </div>
        </div>
      )}
      {state && (
        <p className="text-xs text-secondary" aria-live="polite">
          {t(state)}
        </p>
      )}
    </FieldGroup>
  )
}
