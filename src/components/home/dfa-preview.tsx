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
import { Input } from "@/components/ui/input"
import { endsInOne } from "@/data/examples/dfa"
import { useKeptState } from "@/hooks/use-kept-state"
import { simulate } from "@/lib/automata/engine/simulate"
import { useTranslations } from "next-intl"
import { useId, useMemo } from "react"

export function DfaPreview() {
  const t = useTranslations("simulator")
  const home = useTranslations("home")
  const [input, setInput] = useKeptState("home.input", "101")
  const id = useId()
  const result = useMemo(
    () => (/^[01]*$/.test(input) ? simulate(endsInOne, input) : null),
    [input],
  )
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
        {result ? (
          <RuntimeCanvas
            machine={endsInOne}
            result={result}
            position={position}
            preview
          />
        ) : (
          <p id={id} role="alert" className="place-self-center text-danger">
            {home("invalid")}
          </p>
        )}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
        <label className="flex min-w-0 items-center gap-2 text-sm text-secondary max-sm:basis-full">
          <span className="shrink-0">{home("binary")}</span>
          <Input
            className="h-11 font-mono text-foreground shadow-none sm:w-28"
            inputMode="numeric"
            autoComplete="off"
            value={input}
            maxLength={64}
            placeholder="ε"
            aria-invalid={!result}
            aria-describedby={result ? undefined : id}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && last) toggle()
            }}
          />
        </label>
        <div className="text-sm font-medium" role="status">
          {result &&
            (done ? (
              <span className={result.accepted ? "text-accent" : "text-danger"}>
                {t(result.accepted ? "accepted" : "rejected")}
              </span>
            ) : (
              t("trace", { position, total: last })
            ))}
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
          <Button
            size="icon"
            disabled={!last}
            aria-label={label}
            title={label}
            onClick={toggle}
          >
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
