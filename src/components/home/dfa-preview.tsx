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
      className="min-w-0 scroll-mt-8 rounded-xl border bg-surface p-4 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-medium sm:text-base">{home("example")}</h2>
        <div role="group" aria-label={home("try")} className="flex gap-1">
          {["101", "10", "111"].map((example) => (
            <Button
              key={example}
              size="sm"
              variant="ghost"
              aria-pressed={input === example}
              className="min-w-11 px-2 font-mono text-secondary aria-pressed:bg-highlight aria-pressed:text-accent"
              onClick={() => {
                setInput(example)
                if (input === example) seek(last)
              }}
            >
              {example}
            </Button>
          ))}
        </div>
      </div>
      <div className="grid h-52 items-stretch sm:h-64">
        <RuntimeCanvas
          machine={endsInOne}
          result={result}
          position={position}
          preview
        />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
        <div className="text-sm font-medium" role="status">
          {done ? (
            <span className={result.accepted ? "text-accent" : "text-danger"}>
              {t(result.accepted ? "accepted" : "rejected")}
            </span>
          ) : (
            t("trace", { position, total: last })
          )}
        </div>
        <div className="flex items-center gap-1 max-sm:[&>button]:size-11">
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
