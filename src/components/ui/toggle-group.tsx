"use client"

import { cn } from "@/lib/utils"
import { Toggle as TogglePrimitive } from "@base-ui/react/toggle"
import { ToggleGroup as ToggleGroupPrimitive } from "@base-ui/react/toggle-group"

function ToggleGroup<Value extends string>({
  className,
  value,
  onValueChange,
  ...props
}: Omit<ToggleGroupPrimitive.Props<Value>, "value" | "onValueChange"> & {
  value: Value
  onValueChange: (value: Value) => void
}) {
  return (
    <ToggleGroupPrimitive<Value>
      data-slot="toggle-group"
      value={[value]}
      onValueChange={(next) => {
        if (next[0] !== undefined) onValueChange(next[0])
      }}
      className={cn(
        "flex items-stretch gap-0.5 rounded-lg border bg-muted p-[3px]",
        className,
      )}
      {...props}
    />
  )
}

function ToggleGroupItem<Value extends string>({
  className,
  ...props
}: TogglePrimitive.Props<Value>) {
  return (
    <TogglePrimitive<Value>
      data-slot="toggle-group-item"
      className={cn(
        "inline-flex flex-1 items-center justify-center rounded-md px-3 py-[5px] text-sm font-medium whitespace-nowrap text-secondary transition-[color,background-color,box-shadow] outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 data-pressed:bg-surface data-pressed:text-foreground data-pressed:shadow-[0_1px_3px_rgb(0_0_0/12%)] max-sm:px-1.5 pointer-coarse:min-h-10",
        className,
      )}
      {...props}
    />
  )
}

export { ToggleGroup, ToggleGroupItem }
