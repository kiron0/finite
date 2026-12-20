"use client"

import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"
import { browserStorage } from "./storage"

type Store = {
  pathEditor: boolean
  machineEditor: boolean
  analysisOpen: boolean
  setPanel: (
    panel: "pathEditor" | "machineEditor" | "analysisOpen",
    open: boolean,
  ) => void
  grid: boolean
  snap: boolean
  minimap: boolean
  speed: number
  progress: Record<string, boolean>
  setGrid: (value: boolean) => void
  setSnap: (value: boolean) => void
  setMinimap: (value: boolean) => void
  setSpeed: (value: number) => void
  solve: (id: string) => void
  resetProgress: () => void
}

export const usePreferences = create<Store>()(
  persist(
    (set) => ({
      pathEditor: false,
      machineEditor: true,
      analysisOpen: false,
      setPanel: (panel, open) => set({ [panel]: open }),
      grid: true,
      snap: false,
      minimap: false,
      speed: 1,
      progress: {},
      setGrid: (grid) => set({ grid }),
      setSnap: (snap) => set({ snap }),
      setMinimap: (minimap) => set({ minimap }),
      setSpeed: (speed) => set({ speed }),
      solve: (id) =>
        set((state) => ({ progress: { ...state.progress, [id]: true } })),
      resetProgress: () => set({ progress: {} }),
    }),
    {
      name: "finit-preferences-v1",
      merge: (persisted, current) => {
        const saved = persisted as Partial<Store> | undefined
        if (!saved) return current
        const next = { ...current }
        for (const key of [
          "pathEditor",
          "machineEditor",
          "analysisOpen",
          "grid",
          "snap",
          "minimap",
        ] as const) {
          if (typeof saved[key] === "boolean") next[key] = saved[key]
        }
        if (
          typeof saved.speed === "number" &&
          Number.isFinite(saved.speed) &&
          saved.speed > 0
        )
          next.speed = saved.speed
        if (saved.progress && typeof saved.progress === "object") {
          next.progress = Object.fromEntries(
            Object.entries(saved.progress).filter(
              ([, value]) => value === true,
            ),
          )
        }
        return next
      },
      storage: createJSONStorage(() => browserStorage("localStorage")),
    },
  ),
)
