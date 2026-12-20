"use client"

import { OpenMachine } from "@/components/common/open-machine"
import { Pause, Play, RotateCcw } from "@/components/icons"
import { RuntimeCanvas } from "@/components/simulator/canvas/runtime"
import { usePlayback } from "@/components/simulator/simulation/use-playback"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { findExample } from "@/data/examples/library"
import { useKeptState } from "@/hooks/use-kept-state"
import { simulate } from "@/lib/automata/engine/simulate"
import { useTranslations } from "next-intl"
import { useId, useMemo } from "react"

export function LessonMachine({
  lesson,
  slug,
  initial,
}: {
  lesson: string
  slug: string
  initial: string
}) {
  const t = useTranslations("lessons")
  const examples = useTranslations("examples")
  const sim = useTranslations("simulator")
  const id = useId()
  const example = findExample(slug)!
  const [input, setInput] = useKeptState(`lesson.${lesson}`, initial)
  const result = useMemo(
    () => simulate(example.machine, input, { strict: false }),
    [example, input],
  )
  const { position, last, playing, toggle, seek } = usePlayback(result, input)
  const done = position === last
  const issue =
    result.status === "invalid" || result.status === "limit-exceeded"
      ? result.status
      : null
  const status = issue
    ? sim(issue)
    : done
      ? sim(result.accepted ? "accepted" : "rejected")
      : sim("trace", { position, total: last })
  return (
    <>
      <div className="overflow-hidden rounded-xl border bg-surface">
        <div className="h-48 sm:h-64">
          {result.steps.length ? (
            <RuntimeCanvas
              machine={example.machine}
              result={result}
              position={position}
              preview
            />
          ) : (
            <div className="grid h-full place-items-center p-6 text-sm text-secondary">
              {status}
            </div>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2 border-t bg-background p-3">
          <Label htmlFor={id} className="sr-only">
            {t("input")}
          </Label>
          <Input
            id={id}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            className="h-11 w-28 font-mono sm:h-8 sm:w-32"
            spellCheck={false}
            autoComplete="off"
          />
          <Button
            size="icon-sm"
            className="max-sm:size-11"
            aria-label={
              done ? sim("restart") : playing ? sim("pause") : sim("play")
            }
            onClick={toggle}
            disabled={!last}
          >
            {done ? <RotateCcw /> : playing ? <Pause /> : <Play />}
          </Button>
          <div className="min-w-24 flex-1">
            <Slider
              min={0}
              max={Math.max(1, last)}
              value={[position]}
              disabled={!last}
              onValueChange={([value]) => seek(value)}
              thumbLabel={sim("trace", { position, total: last })}
            />
          </div>
          <span
            role="status"
            className={
              issue
                ? "text-sm text-danger"
                : done
                  ? result.accepted
                    ? "text-sm font-medium text-accent"
                    : "text-sm font-medium text-danger"
                  : "text-sm text-secondary"
            }
          >
            {status}
          </span>
        </div>
      </div>
      <OpenMachine
        machine={example.machine}
        name={examples(example.titleKey)}
        input={input}
        variant="default"
        size="sm"
      >
        {t("open")}
      </OpenMachine>
    </>
  )
}
