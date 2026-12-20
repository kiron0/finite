"use client"

import { useCallback, useLayoutEffect, useSyncExternalStore } from "react"

export type Theme = "light" | "dark"

const script = `try{if(localStorage.getItem("theme")==="dark"){document.documentElement.classList.add("dark");document.documentElement.style.colorScheme="dark"}}catch(e){}`

function stored(): Theme {
  try {
    return localStorage.getItem("theme") === "dark" ? "dark" : "light"
  } catch {
    return "light"
  }
}

export function ThemeScript() {
  useLayoutEffect(() => {
    const theme = stored()
    document.documentElement.classList.toggle("dark", theme === "dark")
    document.documentElement.style.colorScheme = theme
  }, [])
  return (
    <script
      suppressHydrationWarning
      type={typeof window === "undefined" ? undefined : "application/json"}
      dangerouslySetInnerHTML={{ __html: script }}
    />
  )
}

function subscribe(change: () => void) {
  const observer = new MutationObserver(change)
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  })
  return () => observer.disconnect()
}

function read(): Theme {
  return document.documentElement.classList.contains("dark") ? "dark" : "light"
}

export function applyTheme(theme: Theme) {
  const root = document.documentElement
  const pause = document.createElement("style")
  pause.textContent = "*,*::before,*::after{transition:none!important}"
  document.head.appendChild(pause)
  root.classList.toggle("dark", theme === "dark")
  root.style.colorScheme = theme
  try {
    localStorage.setItem("theme", theme)
  } catch {}
  void window.getComputedStyle(document.body).opacity
  requestAnimationFrame(() => pause.remove())
}

export function useTheme() {
  const resolvedTheme = useSyncExternalStore<Theme | undefined>(
    subscribe,
    read,
    () => undefined,
  )
  const setTheme = useCallback((theme: Theme) => applyTheme(theme), [])
  return { resolvedTheme, setTheme }
}
