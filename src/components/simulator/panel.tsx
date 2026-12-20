"use client"

import { ChevronDown, X } from "@/components/icons"
import { Button } from "@/components/ui/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { cn } from "@/lib/utils"
import { Drawer } from "@base-ui/react/drawer"
import { useRef, type ReactNode, type RefObject } from "react"

export function WorkspacePanel({
  id,
  layout,
  open,
  title,
  label = title,
  closeLabel,
  triggerRef,
  onClose,
  children,
  className,
}: {
  id: string
  layout: "phone" | "tablet" | "desktop"
  open: boolean
  title: string
  label?: string
  closeLabel: string
  triggerRef: RefObject<HTMLButtonElement | null>
  onClose: () => void
  children: ReactNode
  className: string
}) {
  if (layout === "phone") {
    return (
      <Drawer.Root
        open={open}
        onOpenChange={(next, details) => {
          // A nested Radix select or popover handles Escape first.
          if (
            details.reason === "escape-key" &&
            details.event.defaultPrevented
          ) {
            details.cancel()
            return
          }
          if (!next) onClose()
        }}
      >
        <Drawer.Portal keepMounted>
          <Drawer.Backdrop className="fixed inset-0 z-50 bg-black/40 opacity-[calc(1-var(--drawer-swipe-progress,0))] transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0 data-swiping:duration-0 motion-reduce:transition-none" />
          <Drawer.Viewport className="fixed inset-0 z-50 flex items-end">
            <Drawer.Popup
              id={id}
              finalFocus={triggerRef}
              className="workspace flex h-[85dvh] w-full min-w-0 translate-y-(--drawer-swipe-movement-y) flex-col rounded-t-2xl border-t bg-background pb-[env(safe-area-inset-bottom)] shadow-lg transition-transform duration-200 ease-out outline-none data-ending-style:translate-y-full data-starting-style:translate-y-full data-swiping:duration-0 motion-reduce:transition-none"
            >
              <div className="shrink-0 touch-none border-b px-4 pt-2 select-none">
                <div
                  aria-hidden="true"
                  className="mx-auto h-1 w-10 rounded-full bg-secondary/40"
                />
                <Drawer.Title className="truncate py-2.5 text-center text-base font-medium">
                  {title}
                </Drawer.Title>
                <Drawer.Close className="sr-only focus-visible:not-sr-only">
                  {closeLabel}
                </Drawer.Close>
              </div>
              {children}
            </Drawer.Popup>
          </Drawer.Viewport>
        </Drawer.Portal>
      </Drawer.Root>
    )
  }

  return (
    <aside
      id={id}
      aria-label={label}
      className={cn(
        "flex min-h-0 min-w-0 flex-col bg-background",
        className,
        !open && "hidden",
      )}
    >
      <div className="flex h-11 shrink-0 items-center justify-between gap-2 border-b px-4">
        <h2 className="truncate text-sm font-medium">{title}</h2>
        <Button
          size="icon-sm"
          variant="ghost"
          className={cn("-me-2 size-11", layout === "desktop" && "hidden")}
          aria-label={closeLabel}
          onClick={() => {
            onClose()
            triggerRef.current?.focus()
          }}
        >
          <X />
        </Button>
      </div>
      {children}
    </aside>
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
  defaultOpen = true,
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
