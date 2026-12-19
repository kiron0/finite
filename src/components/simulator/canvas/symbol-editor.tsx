"use client"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Popover, PopoverAnchor, PopoverContent } from "@/components/ui/popover"
import { setTransitionSymbols, symbolsBetween } from "@/lib/automata/edit"
import { normalizeSymbol } from "@/lib/automata/engine/tokenize"
import type { SymbolTarget } from "@/stores/editor-store"
import { useMachineStore } from "@/stores/machine-store"
import { Plus } from "lucide-react"
import { useTranslations } from "next-intl"
import { useId, useState } from "react"

export function SymbolEditor({
  target,
  onClose,
}: {
  target: SymbolTarget
  onClose: () => void
}) {
  const t = useTranslations("canvas")
  const id = useId()
  const machine = useMachineStore((state) => state.machine)
  const edit = useMachineStore((state) => state.edit)
  const existing = symbolsBetween(machine, target.from, target.to)
  const [picked, setPicked] = useState<(string | null)[]>(() =>
    existing.length
      ? existing
      : machine.alphabet.length
        ? [machine.alphabet[0]]
        : machine.type === "epsilon-nfa"
          ? [null]
          : [],
  )
  const [extra, setExtra] = useState("")
  const options: (string | null)[] = [
    ...(machine.type === "epsilon-nfa" ? [null] : []),
    ...machine.alphabet,
    ...picked.filter(
      (symbol) => symbol !== null && !machine.alphabet.includes(symbol),
    ),
  ]
  const labels = new Map(machine.states.map((state) => [state.id, state.label]))
  const has = (symbol: string | null) => picked.includes(symbol)
  function toggle(symbol: string | null, on: boolean) {
    setPicked((current) =>
      on ? [...current, symbol] : current.filter((entry) => entry !== symbol),
    )
  }
  function addExtra() {
    const symbol = extra.normalize("NFC")
    if (!symbol.trim() || symbol === "ε") return
    if (
      !picked.some(
        (entry) => entry !== null && normalizeSymbol(entry) === symbol,
      )
    )
      setPicked((current) => [...current, symbol])
    setExtra("")
  }
  return (
    <Popover open onOpenChange={(open) => !open && onClose()}>
      <PopoverAnchor
        className="pointer-events-none absolute size-px"
        style={{ left: target.point.x, top: target.point.y }}
      />
      <PopoverContent className="w-64" align="start">
        <form
          className="grid gap-3"
          onSubmit={(event) => {
            event.preventDefault()
            edit((current) =>
              setTransitionSymbols(current, target.from, target.to, picked),
            )
            onClose()
          }}
        >
          <div>
            <p className="text-sm font-medium">{t("symbolsTitle")}</p>
            <p className="font-mono text-xs text-secondary">
              {labels.get(target.from)} → {labels.get(target.to)}
            </p>
          </div>
          {options.length > 0 ? (
            <div className="flex max-h-40 flex-wrap gap-2 overflow-auto">
              {options.map((symbol) => (
                <Label
                  key={symbol ?? "ε"}
                  className="flex h-7 items-center gap-1.5 rounded-md border bg-background px-2 font-mono text-sm font-normal"
                >
                  <Checkbox
                    checked={has(symbol)}
                    onCheckedChange={(value) => toggle(symbol, value === true)}
                  />
                  {symbol ?? "ε"}
                </Label>
              ))}
            </div>
          ) : (
            <p className="text-xs text-secondary">{t("noSymbols")}</p>
          )}
          <div className="flex gap-2">
            <Input
              id={`${id}-extra`}
              aria-label={t("newSymbol")}
              placeholder={t("newSymbol")}
              value={extra}
              maxLength={256}
              onChange={(event) => setExtra(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault()
                  addExtra()
                }
              }}
              className="h-8 font-mono placeholder:font-sans"
            />
            <Button
              type="button"
              size="icon-sm"
              aria-label={t("addSymbol")}
              title={t("addSymbol")}
              onClick={addExtra}
              disabled={!extra.trim()}
            >
              <Plus />
            </Button>
          </div>
          <div className="flex justify-between gap-2">
            {existing.length > 0 ? (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                className="text-danger"
                onClick={() => {
                  edit((current) =>
                    setTransitionSymbols(current, target.from, target.to, []),
                  )
                  onClose()
                }}
              >
                {t("deleteTransition")}
              </Button>
            ) : (
              <span />
            )}
            <div className="flex gap-2">
              <Button type="button" size="sm" onClick={onClose}>
                {t("cancel")}
              </Button>
              <Button type="submit" size="sm" variant="default">
                {t("save")}
              </Button>
            </div>
          </div>
        </form>
      </PopoverContent>
    </Popover>
  )
}
