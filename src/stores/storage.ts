import type { StateStorage } from "zustand/middleware"

export function browserStorage(
  key: "sessionStorage" | "localStorage",
): StateStorage {
  return {
    getItem(name) {
      try {
        return globalThis.window?.[key]?.getItem(name) ?? null
      } catch {
        return null
      }
    },
    setItem(name, value) {
      try {
        globalThis.window?.[key]?.setItem(name, value)
      } catch {}
    },
    removeItem(name) {
      try {
        globalThis.window?.[key]?.removeItem(name)
      } catch {}
    },
  }
}
