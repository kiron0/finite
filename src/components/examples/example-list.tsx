"use client"

import { Reveal } from "@/components/common/reveal"
import { Canvas } from "@/components/simulator/canvas"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { library, type AutomataExample } from "@/data/examples/library"
import { useKeptState } from "@/hooks/use-kept-state"
import { Link } from "@/i18n/navigation"
import { useTranslations } from "next-intl"
import { useEffect, useRef, useState } from "react"

const groups = ["all", "dfa", "nfa", "epsilon-nfa", "bangla"] as const

export function ExampleList() {
  const t = useTranslations("examples")
  const [group, setGroup] = useKeptState<(typeof groups)[number]>(
    "examples.group",
    "all",
  )
  const shown = library.filter(
    (example) => group === "all" || example.group === group,
  )
  return (
    <div className="space-y-6">
      <ToggleGroup
        aria-label={t("filter")}
        className="reveal w-fit max-w-full"
        value={group}
        onValueChange={setGroup}
      >
        {groups.map((value) => (
          <ToggleGroupItem key={value} value={value}>
            {value === "all" ? t("all") : t(`group-${value}`)}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((example) => (
          <ExampleCard key={example.slug} example={example} />
        ))}
      </ul>
    </div>
  )
}

function ExampleCard({ example }: { example: AutomataExample }) {
  const t = useTranslations("examples")
  const preview = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    if (!("IntersectionObserver" in window)) {
      const frame = requestAnimationFrame(() => setVisible(true))
      return () => cancelAnimationFrame(frame)
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setVisible(true)
        observer.disconnect()
      },
      { rootMargin: "180px" },
    )
    observer.observe(preview.current!)
    return () => observer.disconnect()
  }, [])
  return (
    <Reveal
      as="li"
      className="group relative overflow-hidden rounded-xl border bg-surface transition-colors hover:border-input has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
    >
      <div ref={preview} className="pointer-events-none h-36 border-b">
        {visible && <Canvas machine={example.machine} preview />}
      </div>
      <div className="space-y-1.5 p-4">
        <div className="flex items-center gap-2 text-xs text-secondary">
          <span className="rounded bg-muted px-1.5 py-0.5 font-mono">
            {example.type === "epsilon-nfa"
              ? "ε-NFA"
              : example.type.toUpperCase()}
          </span>
          <span>{t(example.difficulty)}</span>
        </div>
        <h2 className="font-medium">
          <Link
            href={`/examples/${example.slug}`}
            className="after:absolute after:inset-0 focus-visible:outline-none"
          >
            {t(example.titleKey)}
          </Link>
        </h2>
        <p className="text-sm text-secondary">{t(example.descriptionKey)}</p>
      </div>
    </Reveal>
  )
}
