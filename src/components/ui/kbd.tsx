import { cn } from "@/lib/utils"
import * as React from "react"

export function Kbd({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      className={cn(
        "inline-flex h-5 min-w-5 items-center justify-center rounded border bg-muted px-1 font-mono text-[11px] text-secondary",
        className,
      )}
      {...props}
    />
  )
}
