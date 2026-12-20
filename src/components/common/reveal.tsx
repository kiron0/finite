"use client"

import { cn } from "@/lib/utils"
import { createElement, type HTMLAttributes } from "react"

let observer: IntersectionObserver | undefined

// Wait until the first line is in view, even when scrolling slowly.
const inset = 32

function observeSection(node: HTMLElement | null) {
  // Visible sections start in CSS on first paint, even without JavaScript.
  if (
    !node ||
    !("IntersectionObserver" in window) ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    node.getBoundingClientRect().top < window.innerHeight - inset
  )
    return

  observer ??= new IntersectionObserver(
    (entries, observer) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue
        target.removeAttribute("data-reveal-pending")
        observer.unobserve(target)
      }
    },
    { rootMargin: `0px 0px -${inset}px` },
  )
  node.setAttribute("data-reveal-pending", "")
  observer.observe(node)
  return () => {
    observer?.unobserve(node)
    node.removeAttribute("data-reveal-pending")
  }
}

type Props = HTMLAttributes<HTMLElement> & {
  as?: "div" | "section" | "li" | "aside" | "nav" | "footer"
}

export function Reveal({ as = "div", className, ...props }: Props) {
  return createElement(as, {
    ...props,
    className: cn("reveal", className),
    ref: observeSection,
  })
}
