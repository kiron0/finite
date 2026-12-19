"use client"

import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"

type Store = {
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
      storage: createJSONStorage(() => localStorage),
    },
  ),
)
