"use client"

import { ClipboardCopy, Download, Plus, X } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  addState,
  addSymbol,
  removeStates,
  removeSymbol,
  setCellTargets,
} from "@/lib/automata/edit"
import {
  transitionTable,
  type TableCell as Cell,
} from "@/lib/automata/serializers"
import { cn } from "@/lib/utils"
import { useMachineStore } from "@/stores/machine-store"
import { useTranslations } from "next-intl"
import { useMemo, useRef, useState, type KeyboardEvent } from "react"
import { useCommands } from "../commands"

const none = "\u2205"

function CellEditor({
  from,
  cell,
  row,
  column,
  active,
  onKey,
}: {
  from: string
  cell: Cell
  row: number
  column: number
  active: boolean
  onKey: (event: KeyboardEvent<HTMLButtonElement>) => void
}) {
  const t = useTranslations("table")
  const machine = useMachineStore((state) => state.machine)
  const edit = useMachineStore((state) => state.edit)
  const labels = new Map(machine.states.map((state) => [state.id, state.label]))
  const multiple = machine.type !== "dfa"
  const text = cell.targets.length
    ? cell.targets.length === 1 && !multiple
      ? labels.get(cell.targets[0])
      : `{${cell.targets.map((id) => labels.get(id)).join(", ")}}`
    : "∅"
  const symbol = cell.symbol ?? "ε"
  const fromLabel = labels.get(from) ?? from
  function set(targets: string[]) {
    edit((current) => setCellTargets(current, from, cell.symbol, targets))
  }
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          data-cell={`${row}:${column}`}
          onKeyDown={onKey}
          aria-label={t("cell", {
            state: fromLabel,
            symbol,
            targets: text ?? "∅",
          })}
          className={cn(
            "w-full min-w-12 px-2 font-mono font-normal break-all whitespace-normal",
            !cell.targets.length && "text-secondary",
            cell.missing &&
              "bg-amber-500/12 text-amber-700 dark:text-amber-300",
            cell.conflict && "bg-danger/10 text-danger",
            active && "bg-highlight font-semibold text-accent",
          )}
        >
          {text}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-56" align="center">
        <p className="mb-2 font-mono text-xs text-secondary">
          δ({fromLabel}, {symbol})
        </p>
        {multiple ? (
          <div className="grid max-h-56 gap-1 overflow-auto">
            {machine.states.map((state) => (
              <Label
                key={state.id}
                className="flex items-center gap-2 rounded px-1 py-1 font-normal hover:bg-muted"
              >
                <Checkbox
                  checked={cell.targets.includes(state.id)}
                  onCheckedChange={(value) =>
                    set(
                      value === true
                        ? [...cell.targets, state.id]
                        : cell.targets.filter((id) => id !== state.id),
                    )
                  }
                />
                <span className="font-mono">{state.label}</span>
              </Label>
            ))}
          </div>
        ) : (
          <RadioGroup
            className="max-h-56 gap-1 overflow-auto"
            aria-label={`δ(${fromLabel}, ${symbol})`}
            value={cell.targets.length === 1 ? cell.targets[0] : none}
            onValueChange={(value) => set(value === none ? [] : [value])}
          >
            {[{ id: none, label: "∅" }, ...machine.states].map((state) => (
              <Label
                key={state.id}
                className="flex items-center gap-2 rounded px-1 py-1 font-normal hover:bg-muted"
              >
                <RadioGroupItem value={state.id} />
                <span className="font-mono">{state.label}</span>
              </Label>
            ))}
          </RadioGroup>
        )}
      </PopoverContent>
    </Popover>
  )
}

export function TransitionTable({ active }: { active: string[] }) {
  const t = useTranslations("table")
  const editor = useTranslations("editor")
  const machine = useMachineStore((state) => state.machine)
  const edit = useMachineStore((state) => state.edit)
  const commands = useCommands()
  const [symbol, setSymbol] = useState("")
  const [state, setState] = useState("")
  const [copied, setCopied] = useState(false)
  const table = useMemo(() => transitionTable(machine), [machine])
  const current = useMemo(() => new Set(active), [active])
  const root = useRef<HTMLDivElement>(null)

  function onKey(row: number, column: number) {
    return (event: KeyboardEvent<HTMLButtonElement>) => {
      const moves: Record<string, [number, number]> = {
        ArrowUp: [-1, 0],
        ArrowDown: [1, 0],
        ArrowLeft: [0, -1],
        ArrowRight: [0, 1],
      }
      const move = moves[event.key]
      if (!move) return
      event.preventDefault()
      event.stopPropagation()
      const next = root.current?.querySelector<HTMLButtonElement>(
        `[data-cell="${row + move[0]}:${column + move[1]}"]`,
      )
      next?.focus()
    }
  }

  return (
    <div ref={root} className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          size="xs"
          variant="outline"
          onClick={async () => {
            setCopied(await commands.copyMarkdown())
            window.setTimeout(() => setCopied(false), 1500)
          }}
        >
          <ClipboardCopy />
          {copied ? t("copied") : t("copyMarkdown")}
        </Button>
        <Button
          type="button"
          size="xs"
          variant="outline"
          onClick={() => commands.exportCsv()}
        >
          <Download />
          {t("exportCsv")}
        </Button>
      </div>
      {machine.states.length ? (
        <div className="max-h-96 overflow-auto rounded-lg border bg-surface">
          <Table>
            <TableCaption className="sr-only">{t("caption")}</TableCaption>
            <TableHeader className="sticky top-0 z-10 bg-surface text-xs">
              <TableRow className="border-b">
                <TableHead scope="col" className="px-2 py-2">
                  {t("state")}
                </TableHead>
                {table.columns.map((column) => (
                  <TableHead
                    key={column ?? "ε"}
                    scope="col"
                    className="px-1 py-2 text-center font-mono"
                  >
                    <span className="inline-flex items-center gap-0.5">
                      {column ?? "ε"}
                      {column !== null && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-xs"
                          aria-label={editor("removeSymbol", {
                            symbol: column,
                          })}
                          title={editor("removeSymbol", { symbol: column })}
                          className="size-4 text-secondary hover:bg-transparent hover:text-danger"
                          onClick={() => edit((m) => removeSymbol(m, column))}
                        >
                          <X className="size-3" />
                        </Button>
                      )}
                    </span>
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {table.rows.map((row, r) => (
                <TableRow key={row.state} className="border-b last:border-b-0">
                  <TableHead
                    scope="row"
                    className="px-2 py-1 font-mono font-normal text-foreground"
                  >
                    <span className="inline-flex items-center gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        aria-label={editor("removeState", { state: row.label })}
                        title={editor("removeState", { state: row.label })}
                        className="size-4 text-secondary hover:bg-transparent hover:text-danger"
                        onClick={() =>
                          edit((m) => removeStates(m, [row.state]))
                        }
                      >
                        <X className="size-3" />
                      </Button>
                      <span className="text-secondary" aria-hidden="true">
                        {row.initial ? "→" : ""}
                        {row.accepting ? "*" : ""}
                      </span>
                      <span className="sr-only">
                        {[
                          row.initial && t("initial"),
                          row.accepting && t("accepting"),
                        ]
                          .filter(Boolean)
                          .join(", ")}
                      </span>
                      <span
                        className="block max-w-32 truncate"
                        title={row.label}
                      >
                        {row.label}
                      </span>
                    </span>
                  </TableHead>
                  {row.cells.map((cell, c) => (
                    <TableCell key={cell.symbol ?? "ε"} className="px-1 py-1">
                      <CellEditor
                        from={row.state}
                        cell={cell}
                        row={r}
                        column={c}
                        active={cell.transitionIds.some((id) =>
                          current.has(id),
                        )}
                        onKey={onKey(r, c)}
                      />
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : (
        <p className="text-sm text-secondary">{editor("empty")}</p>
      )}
      <div className="grid grid-cols-2 gap-2">
        <form
          className="flex gap-1"
          onSubmit={(event) => {
            event.preventDefault()
            if (!state.trim()) return
            edit((m) => addState(m, { label: state }).machine)
            setState("")
          }}
        >
          <Input
            name="table-state"
            value={state}
            onChange={(event) => setState(event.target.value)}
            aria-label={editor("newState")}
            placeholder={t("addRow")}
            className="h-8 font-mono placeholder:font-sans"
            maxLength={160}
          />
          <Button
            type="submit"
            size="icon-sm"
            aria-label={t("addRow")}
            disabled={!state.trim()}
          >
            <Plus />
          </Button>
        </form>
        <form
          className="flex gap-1"
          onSubmit={(event) => {
            event.preventDefault()
            edit((m) => addSymbol(m, symbol))
            setSymbol("")
          }}
        >
          <Input
            name="table-symbol"
            value={symbol}
            onChange={(event) => setSymbol(event.target.value)}
            aria-label={editor("symbol")}
            placeholder={t("addColumn")}
            className="h-8 font-mono placeholder:font-sans"
            maxLength={256}
          />
          <Button
            type="submit"
            size="icon-sm"
            aria-label={t("addColumn")}
            disabled={!symbol.trim()}
          >
            <Plus />
          </Button>
        </form>
      </div>
      <p className="text-xs text-secondary">{t("legend")}</p>
    </div>
  )
}
