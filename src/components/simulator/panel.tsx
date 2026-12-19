"use client"

import { ChevronDown } from "@/components/icons"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { cn } from "@/lib/utils"
import { useRef, type ReactNode } from "react"

export function PanelHeader({
  title,
  meta,
  className,
}: {
  title: ReactNode
  meta?: ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        "flex h-11 shrink-0 items-center justify-between gap-2 border-b px-4",
        className,
      )}
    >
      <h2 className="truncate text-sm font-medium">{title}</h2>
      {meta}
    </div>
  )
}

export function FieldGroup({
  label,
  meta,
  children,
  className,
}: {
  label: ReactNode
  meta?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <section className={cn("flex min-w-0 flex-col gap-2", className)}>
      <div className="flex min-h-5 items-center justify-between gap-2">
        <h3 className="text-xs font-medium text-secondary">{label}</h3>
        {meta}
      </div>
      {children}
    </section>
  )
}

export function PanelSection({
  title,
  meta,
  open,
  defaultOpen,
  onOpenChange,
  children,
  className,
}: {
  title: ReactNode
  meta?: ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  children: ReactNode
  className?: string
}) {
  const root = useRef<HTMLDivElement>(null)
  function change(next: boolean) {
    onOpenChange?.(next)
    if (!next) return
    window.setTimeout(() => {
      const reduce = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches
      root.current?.scrollIntoView({
        block: "nearest",
        behavior: reduce ? "auto" : "smooth",
      })
    }, 220)
  }
  return (
    <Collapsible
      ref={root}
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={change}
      className="group/section scroll-mt-11 border-b"
    >
      <CollapsibleTrigger className="flex h-11 w-full items-center gap-2 px-4 text-left text-sm font-medium transition-colors outline-none hover:bg-muted/60 focus-visible:bg-muted/60">
        <span className="min-w-0 flex-1 truncate">{title}</span>
        {meta}
        <ChevronDown
          aria-hidden="true"
          className="size-4 shrink-0 text-secondary transition-transform duration-200 group-data-[state=open]/section:rotate-180"
        />
      </CollapsibleTrigger>
      <CollapsibleContent className={cn("px-4 pb-4", className)}>
        {children}
      </CollapsibleContent>
    </Collapsible>
  )
}
