"use client"

import { examples } from "@/data/examples"
import { movePositions } from "@/lib/automata/edit"
import { automatonSchema } from "@/lib/automata/validation/schema"
import type { Automaton, MachineType, Position } from "@/types/automata"
import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"
import { browserStorage } from "./storage"

type Entry = { machine: Automaton; semantic: boolean; input?: string }
type Store = {
  machine: Automaton
  input: string
  strict: boolean
  revision: number
  past: Entry[]
  future: Entry[]
  group: string | null
  projectId: string | null
  documentRevision: number
  projectVersion: string | null
  savedRevision: number
  layoutRevision: number
  setProject: (id: string | null) => void
  markSaved: (version?: string, revision?: number) => void
  load: (
    machine: Automaton,
    projectId?: string | null,
    input?: string,
    version?: string,
  ) => void
  setName: (name: string) => void
  moveMany: (positions: ReadonlyMap<string, Position>) => void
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

// Switching machines can also replace the sample input. Ordinary edits should
// leave the current input alone, including when stepping through undo history.
function snapshot(state: Store, next: Automaton, semantic: boolean): Entry {
  return {
    machine: state.machine,
    semantic,
    input: state.machine.id !== next.id ? state.input : undefined,
  }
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
      projectId: null,
      savedRevision: 0,
      documentRevision: 0,
      projectVersion: null,
      layoutRevision: 0,
      setProject: (projectId) => set({ projectId, projectVersion: null }),
      markSaved: (version, revision) =>
        set((state) => ({
          savedRevision: revision ?? state.layoutRevision,
          projectVersion: version ?? state.projectVersion,
        })),
      load: (machine, projectId, input = "", version) => {
        if (projectId === undefined) {
          get().edit(() => machine)
          return
        }
        set((state) => ({
          documentRevision: state.documentRevision + 1,
          projectVersion: version ?? null,
          machine,
          projectId,
          input,
          past: [],
          future: [],
          group: null,
          revision: state.revision + 1,
          layoutRevision: state.layoutRevision + 1,
          savedRevision: projectId
            ? state.layoutRevision + 1
            : state.savedRevision,
        }))
      },
      setName: (name) =>
        get().edit((machine) => ({ ...machine, name }), false, "name"),
      moveMany: (positions) =>
        get().edit((machine) => movePositions(machine, positions), false),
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
              : [...state.past, snapshot(state, machine, semantic)].slice(-100),
            future: [],
            group: group ?? null,
            layoutRevision: state.layoutRevision + 1,
          }
        }),
      setType: (type) => get().edit((machine) => ({ ...machine, type })),
      setInput: (input) => set({ input }),
      setStrict: (strict) =>
        set((state) => ({ strict, revision: state.revision + 1 })),
      loadExample: (type) => {
        get().edit(() => examples[type])
        set({ input: type === "epsilon-nfa" ? "111" : "101" })
      },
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
            input: entry.input ?? state.input,
            revision: state.revision + Number(entry.semantic),
            group: null,
            layoutRevision: state.layoutRevision + 1,
            past: state.past.slice(0, -1),
            future: [
              snapshot(state, entry.machine, entry.semantic),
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
            input: entry.input ?? state.input,
            revision: state.revision + Number(entry.semantic),
            group: null,
            layoutRevision: state.layoutRevision + 1,
            past: [
              ...state.past,
              snapshot(state, entry.machine, entry.semantic),
            ],
            future: state.future.slice(1),
          }
        }),
    }),
    {
      name: "finit-editor-v1",
      storage: createJSONStorage(() => browserStorage("sessionStorage")),
      partialize: ({
        machine,
        input,
        strict,
        projectId,
        projectVersion,
        layoutRevision,
        savedRevision,
      }) => ({
        ...(projectVersion && {
          projectVersion,
          dirty: layoutRevision !== savedRevision,
        }),
        machine,
        input,
        strict,
        projectId,
      }),
      merge: (persisted, current) => {
        const saved = (persisted ?? {}) as Partial<Store> & { dirty?: boolean }
        const machine = automatonSchema.safeParse(saved.machine)
        if (!machine.success) return current
        return {
          ...current,
          machine: machine.data,
          projectVersion:
            typeof saved.projectVersion === "string"
              ? saved.projectVersion
              : null,
          savedRevision: saved.dirty === true ? -1 : 0,
          input:
            typeof saved.input === "string"
              ? saved.input.slice(0, 10000)
              : current.input,
          strict:
            typeof saved.strict === "boolean" ? saved.strict : current.strict,
          projectId:
            typeof saved.projectId === "string" ? saved.projectId : null,
        }
      },
    },
  ),
)
