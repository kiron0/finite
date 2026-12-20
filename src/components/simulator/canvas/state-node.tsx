"use client"

import { AlertTriangle, ArrowRight } from "@/components/icons"
import { Input } from "@/components/ui/input"
import { renameState } from "@/lib/automata/edit"
import { stateRadius, type Point } from "@/lib/automata/layout/geometry"
import { cn } from "@/lib/utils"
import { useEditorStore } from "@/stores/editor-store"
import { useMachineStore } from "@/stores/machine-store"
import { memo, useState } from "react"

type StateData = {
  label: string
  initial: boolean
  accepting: boolean
  active: boolean
  aria: string
  editable: boolean
  problem: string | null
  muted: boolean
}

function RenameField({ id, label }: { id: string; label: string }) {
  const [value, setValue] = useState(label)
  const edit = useMachineStore((state) => state.edit)
  const setEditing = useEditorStore((state) => state.setEditing)
  function commit() {
    const next = value.trim().normalize("NFC")
    if (next && next !== label)
      edit((machine) => renameState(machine, id, next))
    setEditing(null)
  }
  return (
    <Input
      autoFocus
      value={value}
      maxLength={160}
      aria-label={label}
      onFocus={(event) => event.currentTarget.select()}
      onChange={(event) => setValue(event.target.value)}
      onBlur={commit}
      onKeyDown={(event) => {
        event.stopPropagation()
        if (event.key === "Enter") commit()
        if (event.key === "Escape") setEditing(null)
      }}
      className="relative h-auto w-full rounded-none border-0 bg-transparent! px-1 py-0 text-center font-mono text-base shadow-none focus-visible:ring-0"
    />
  )
}

export const StateShape = memo(function StateShape({
  id,
  data,
  selected,
  center,
  target,
}: {
  id: string
  data: StateData
  selected: boolean
  center: Point
  target: boolean
}) {
  const editing = useEditorStore((state) => state.editing === id)
  return (
    <div
      role="group"
      data-state-id={id}
      style={{ left: center.x - stateRadius, top: center.y - stateRadius }}
      tabIndex={data.editable ? 0 : undefined}
      aria-label={data.aria}
      title={data.problem ?? undefined}
      className={cn(
        "group absolute grid size-14 place-items-center rounded-full border-2 border-foreground bg-surface font-mono text-base text-foreground transition-[border-color,background-color,color,box-shadow,opacity] duration-200",
        data.editable &&
          "cursor-grab focus-visible:outline-2 focus-visible:outline-accent active:cursor-grabbing",
        data.muted && "opacity-55",
        data.problem && "border-danger",
        data.active &&
          "border-accent bg-highlight text-accent shadow-[0_0_0_5px_color-mix(in_oklch,var(--accent)_16%,transparent)]",
        target && "ring-4 ring-accent/40",
        selected && "outline-2 outline-offset-4 outline-accent outline-dashed",
      )}
    >
      {data.editable && (
        <span
          data-connector
          aria-hidden="true"
          className="absolute top-1/2 -right-3 grid size-6 -translate-y-1/2 cursor-crosshair place-items-center"
        >
          <span className="size-3 rounded-full border-2 border-surface bg-accent opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 pointer-coarse:opacity-100" />
        </span>
      )}
      {data.initial && (
        <ArrowRight
          aria-hidden="true"
          className="absolute top-1/2 -left-7 size-5 -translate-y-1/2 text-secondary"
        />
      )}
      {data.accepting && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-1 rounded-full border-[1.5px] border-current"
        />
      )}
      {data.problem && (
        <AlertTriangle
          aria-hidden="true"
          className="absolute -top-2 -right-2 size-4 rounded-full bg-surface text-danger"
        />
      )}
      {data.editable && editing ? (
        <RenameField id={id} label={data.label} />
      ) : (
        <span
          className="pointer-events-none relative block w-full truncate px-2.5 text-center"
          title={data.label}
        >
          {data.label}
        </span>
      )}
    </div>
  )
})
