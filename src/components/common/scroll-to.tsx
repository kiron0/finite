"use client"

import { Button } from "@/components/ui/button"
import type { ComponentProps } from "react"

export function scrollToSection(id: string) {
  const target = document.getElementById(id)
  if (!target) return
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  target.scrollIntoView({
    behavior: reduced ? "auto" : "smooth",
    block: "start",
  })
  const focusable = target.querySelector<HTMLElement>("h1, h2, h3") ?? target
  if (!focusable.hasAttribute("tabindex")) focusable.tabIndex = -1
  focusable.focus({ preventScroll: true })
}

export function ScrollTo({
  target,
  ...props
}: { target: string } & Omit<ComponentProps<typeof Button>, "onClick">) {
  return (
    <Button
      type="button"
      aria-controls={target}
      onClick={() => scrollToSection(target)}
      {...props}
    />
  )
}
