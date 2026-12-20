"use client"

import { OpenMachine } from "@/components/common/open-machine"
import { Reveal } from "@/components/common/reveal"
import { ArrowRight } from "@/components/icons"
import { Canvas } from "@/components/simulator/canvas"
import { RuntimeCanvas } from "@/components/simulator/canvas/runtime"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { AutomataExample } from "@/data/examples/library"
import { keep, useKeptState } from "@/hooks/use-kept-state"
import { useRouter } from "@/i18n/navigation"
import { simulate } from "@/lib/automata/engine/simulate"
import { cn } from "@/lib/utils"
import { useTranslations } from "next-intl"
import { useMemo } from "react"

export function ExampleDetail({ example }: { example: AutomataExample }) {
  const t = useTranslations("examples")
  const [selected, setSelected] = useKeptState<number | null>(
    `example.${example.slug}.test`,
    null,
  )
  const rows = useMemo(
    () =>
      example.testCases.map((test) => {
        const result = simulate(example.machine, test.input, { strict: false })
        return { ...test, result, pass: result.accepted === test.expected }
      }),
    [example],
  )
  const active = selected === null ? null : rows[selected]
  const name = t(example.titleKey)
  const router = useRouter()
  return (
    <div className="grid grid-cols-1 gap-8 split:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="space-y-6">
        <Reveal className="h-80 overflow-hidden rounded-xl border bg-surface">
          {active?.result.steps.length ? (
            <RuntimeCanvas
              machine={example.machine}
              result={active.result}
              position={active.result.steps.length - 1}
              preview
            />
          ) : (
            <Canvas machine={example.machine} preview />
          )}
        </Reveal>
        <Reveal as="section">
          <h2 className="font-medium">{t("explanation")}</h2>
          <p className="mt-2 leading-relaxed text-secondary">
            {t(example.explanationKey)}
          </p>
        </Reveal>
        <Reveal className="flex flex-wrap gap-2 max-sm:[&>button]:grow">
          <OpenMachine
            machine={example.machine}
            name={name}
            input={(
              active ??
              rows.find((row) => row.expected && row.input.length) ??
              rows[0]
            ).input.join("")}
            variant="default"
            size="default"
          >
            {t("open")}
          </OpenMachine>
          <Button
            size="default"
            onClick={() => {
              keep("converter.first", example.slug)
              keep("converter.operation", null)
              router.push("/converter")
            }}
          >
            {t("convert")}
            <ArrowRight />
          </Button>
        </Reveal>
      </div>
      <Reveal as="section">
        <h2 className="mb-3 font-medium">{t("tests")}</h2>
        <div className="overflow-x-auto rounded-xl border bg-surface max-sm:[&_td]:px-1.5 max-sm:[&_th]:px-1.5">
          <Table>
            <TableHeader className="text-xs">
              <TableRow className="border-b">
                <TableHead className="px-3 py-2">{t("input")}</TableHead>
                <TableHead className="px-3 py-2">{t("expected")}</TableHead>
                <TableHead className="px-3 py-2">{t("actual")}</TableHead>
                <TableHead className="px-3 py-2">{t("status")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row, index) => (
                <TableRow
                  key={index}
                  className={cn(
                    "cursor-pointer border-b last:border-b-0 hover:bg-muted/60",
                    selected === index && "bg-highlight",
                  )}
                  onClick={() => setSelected(selected === index ? null : index)}
                >
                  <TableCell className="px-3 py-2 font-mono">
                    <Button
                      type="button"
                      variant="link"
                      size="xs"
                      className="h-auto p-0 font-mono text-sm font-normal text-current"
                      aria-pressed={selected === index}
                    >
                      {row.input.join("") || "ε"}
                    </Button>
                  </TableCell>
                  <TableCell className="px-3 py-2">
                    {t(row.expected ? "accepted" : "rejected")}
                  </TableCell>
                  <TableCell className="px-3 py-2">
                    {t(row.result.accepted ? "accepted" : "rejected")}
                  </TableCell>
                  <TableCell
                    className={cn(
                      "px-3 py-2 font-medium",
                      row.pass ? "text-accent" : "text-danger",
                    )}
                  >
                    {t(row.pass ? "pass" : "fail")}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Reveal>
    </div>
  )
}
