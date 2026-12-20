"use client"

import type { Fragment } from "@/lib/automata/edit"
import type { Position } from "@/types/automata"
import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"
import { browserStorage } from "./storage"

type CanvasView = {
  fit: () => void
  reset: () => void
  center: () => Position
}

export type SymbolTarget = {
  from: string
  to: string
  point: Position
}

type CanvasMenu = {
  kind: "node" | "edge" | "pane"
  id?: string
  from?: string
  to?: string
  point: Position
  flow: Position
}

type Store = {
  symbolTarget: SymbolTarget | null
  menu: CanvasMenu | null
  setSymbolTarget: (target: SymbolTarget | null) => void
  setMenu: (menu: CanvasMenu | null) => void
  selected: string[]
  editing: string | null
  view: CanvasView | null
  setEditing: (id: string | null) => void
  setView: (view: CanvasView | null) => void
  clipboard: Fragment | null
  locked: boolean
  shortcutsOpen: boolean
  paletteOpen: boolean
  practiceId: string | null
  practiceMachine: string | null
  select: (ids: string[]) => void
  setClipboard: (fragment: Fragment | null) => void
  setLocked: (locked: boolean) => void
  setShortcutsOpen: (open: boolean) => void
  setPaletteOpen: (open: boolean) => void
  setPractice: (id: string | null, machine?: string | null) => void
}

export const useEditorStore = create<Store>()(
  persist(
    (set) => ({
      symbolTarget: null,
      menu: null,
      setSymbolTarget: (symbolTarget) => set({ symbolTarget }),
      setMenu: (menu) => set({ menu }),
      selected: [],
      editing: null,
      view: null,
      setEditing: (editing) => set({ editing }),
      setView: (view) => set({ view }),
      clipboard: null,
      locked: false,
      shortcutsOpen: false,
      paletteOpen: false,
      practiceId: null,
      practiceMachine: null,
      select: (selected) =>
        set((state) =>
          state.selected.length === selected.length &&
          state.selected.every((id, i) => id === selected[i])
            ? state
            : { selected },
        ),
      setClipboard: (clipboard) => set({ clipboard }),
      setLocked: (locked) => set({ locked }),
      setShortcutsOpen: (shortcutsOpen) => set({ shortcutsOpen }),
      setPaletteOpen: (paletteOpen) => set({ paletteOpen }),
      setPractice: (practiceId, practiceMachine = null) =>
        set({
          practiceId,
          practiceMachine: practiceId ? practiceMachine : null,
        }),
    }),
    {
      name: "finit-practice-v1",
      storage: createJSONStorage(() => browserStorage("sessionStorage")),
      merge: (persisted, current) => {
        const state = persisted as Partial<Store> | undefined
        if (
          typeof state?.practiceId !== "string" ||
          typeof state.practiceMachine !== "string"
        )
          return current
        return {
          ...current,
          practiceId: state.practiceId,
          practiceMachine: state.practiceMachine,
        }
      },
      partialize: ({ practiceId, practiceMachine }) => ({
        practiceId,
        practiceMachine,
      }),
    },
  ),
)
