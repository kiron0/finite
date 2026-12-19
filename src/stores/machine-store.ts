"use client"

import { examples } from "@/data/examples"
import type { Automaton, MachineType, Position } from "@/types/automata"
import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"

type Entry = { machine: Automaton; semantic: boolean }
type Store = {
  machine: Automaton
  input: string
  strict: boolean
  revision: number
  past: Entry[]
  future: Entry[]
  group: string | null
  edit: (
    update: (machine: Automaton) => Automaton,
    semantic?: boolean,
    group?: string,
  ) => void
  setType: (type: MachineType) => void
  setInput: (input: string) => void
  setStrict: (strict: boolean) => void
  loadExample: (type: MachineType) => void
  move: (id: string, position: Position) => void
  undo: () => void
  redo: () => void
}

export const useMachineStore = create<Store>()(
  persist(
    (set, get) => ({
      machine: examples.dfa,
      input: "101",
      strict: true,
      revision: 0,
      past: [],
      future: [],
      group: null,
      edit: (update, semantic = true, group) =>
        set((state) => {
          const machine = update(state.machine)
          if (state.machine === machine) return state
          const merge = group != null && group === state.group
          return {
            machine,
            revision: state.revision + Number(semantic),
            past: merge
              ? state.past
              : [...state.past, { machine: state.machine, semantic }].slice(
                  -100,
                ),
            future: [],
            group: group ?? null,
          }
        }),
      setType: (type) => get().edit((machine) => ({ ...machine, type })),
      setInput: (input) => set({ input }),
      setStrict: (strict) =>
        set((state) => ({ strict, revision: state.revision + 1 })),
      loadExample: (type) => get().edit(() => examples[type]),
      move: (id, position) =>
        get().edit(
          (machine) => ({
            ...machine,
            states: machine.states.map((state) =>
              state.id === id ? { ...state, position } : state,
            ),
          }),
          false,
        ),
      undo: () =>
        set((state) => {
          const entry = state.past.at(-1)
          if (!entry) return state
          return {
            machine: entry.machine,
            revision: state.revision + Number(entry.semantic),
            group: null,
            past: state.past.slice(0, -1),
            future: [
              { machine: state.machine, semantic: entry.semantic },
              ...state.future,
            ],
          }
        }),
      redo: () =>
        set((state) => {
          const entry = state.future[0]
          if (!entry) return state
          return {
            machine: entry.machine,
            revision: state.revision + Number(entry.semantic),
            group: null,
            past: [
              ...state.past,
              { machine: state.machine, semantic: entry.semantic },
            ],
            future: state.future.slice(1),
          }
        }),
    }),
    {
      name: "finit-editor-v1",
      storage: createJSONStorage(() => sessionStorage),
      partialize: ({ machine, input, strict }) => ({ machine, input, strict }),
    },
  ),
)
