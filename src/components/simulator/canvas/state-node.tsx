"use client"

import { AlertTriangle, ArrowRight } from "@/components/icons"
import { renameState } from "@/lib/automata/edit"
import { cn } from "@/lib/utils"
import { useEditorStore } from "@/stores/editor-store"
import { useMachineStore } from "@/stores/machine-store"
import { Handle, Position, useConnection } from "@xyflow/react"
import type { Node, NodeProps } from "@xyflow/react"
import { memo, useState } from "react"

export type StateData = {
  label: string
  initial: boolean
  accepting: boolean
  active: boolean
  aria: string
  editable: boolean
  problem: string | null
  muted: boolean
}
export type StateNode = Node<StateData, "finit">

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
    <input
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
      className="nodrag nopan relative w-full bg-transparent px-1 text-center font-mono text-base outline-none"
    />
  )
}

export const StateShape = memo(function StateShape({
  id,
  data,
  selected,
}: NodeProps<StateNode>) {
  const connecting = useConnection((connection) => connection.inProgress)
  const editing = useEditorStore((state) => state.editing === id)
  return (
    <div
      aria-label={data.aria}
      title={data.problem ?? undefined}
      className={cn(
        "group relative grid size-14 place-items-center rounded-full border-2 border-foreground bg-surface font-mono text-base text-foreground transition-[border-color,background-color,color,box-shadow,opacity] duration-200",
        data.muted && "opacity-55",
        data.problem && "border-danger",
        data.active &&
          "border-accent bg-highlight text-accent shadow-[0_0_0_5px_color-mix(in_oklch,var(--accent)_16%,transparent)]",
        selected && "outline-2 outline-offset-4 outline-accent outline-dashed",
      )}
    >
      <Handle
        type="target"
        position={Position.Left}
        isConnectableStart={false}
        className={cn("finit-target", connecting && "finit-target-live")}
      />
      {data.editable && (
        <Handle
          type="source"
          position={Position.Right}
          className="finit-source"
        />
      )}
      {!data.editable && (
        <Handle
          type="source"
          position={Position.Right}
          isConnectable={false}
          className="finit-handle"
        />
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
      {editing ? (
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
