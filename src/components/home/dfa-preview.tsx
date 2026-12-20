"use client"

import {
  ArrowLeft,
  ArrowRight,
  Pause,
  Play,
  RotateCcw,
} from "@/components/icons"
import { RuntimeCanvas } from "@/components/simulator/canvas/runtime"
import { usePlayback } from "@/components/simulator/simulation/use-playback"
import { Button } from "@/components/ui/button"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { endsInOne } from "@/data/examples/dfa"
import { useKeptState } from "@/hooks/use-kept-state"
import { simulate } from "@/lib/automata/engine/simulate"
import { useTranslations } from "next-intl"
import { useMemo } from "react"

export function DfaPreview() {
  const t = useTranslations("simulator")
  const home = useTranslations("home")
  const [input, setInput] = useKeptState("home.input", "101")
  const result = useMemo(() => simulate(endsInOne, input), [input])
  const { seek, toggle, position, last, playing } = usePlayback(result)
  const done = last === position
  const label = done ? home("replay") : playing ? t("pause") : t("play")
  return (
    <section
      id="example"
      aria-label={t("example")}
      className="min-w-0 scroll-mt-8 overflow-hidden rounded-2xl border bg-surface shadow-[0_24px_48px_-24px_rgb(0_0_0/0.18)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-background px-4 py-3">
        <h2 className="flex items-center gap-3 text-sm font-medium">
          <span className="font-mono text-xs text-secondary">DFA</span>
          {home("example")}
        </h2>
        <ToggleGroup
          aria-label={home("try")}
          value={input}
          onValueChange={setInput}
        >
          {["101", "10", "111"].map((example) => (
            <ToggleGroupItem
              key={example}
              value={example}
              className="font-mono"
              onClick={() => {
                if (input === example) seek(last)
              }}
            >
              {example}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
      <div className="h-56 sm:h-72">
        <RuntimeCanvas
          machine={endsInOne}
          result={result}
          position={position}
          preview
        />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t bg-background px-3 py-2">
        <div className="ms-1 text-sm font-medium" role="status">
          {done ? (
            <span className={result.accepted ? "text-accent" : "text-danger"}>
              {t(result.accepted ? "accepted" : "rejected")}
            </span>
          ) : (
            t("trace", { position, total: last })
          )}
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            aria-label={t("previous")}
            disabled={!position}
            onClick={() => seek(position - 1)}
          >
            <ArrowLeft />
          </Button>
          <Button size="icon" aria-label={label} title={label} onClick={toggle}>
            {done ? <RotateCcw /> : playing ? <Pause /> : <Play />}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label={t("next")}
            disabled={done}
            onClick={() => seek(position + 1)}
          >
            <ArrowRight />
          </Button>
        </div>
      </div>
    </section>
  )
}
