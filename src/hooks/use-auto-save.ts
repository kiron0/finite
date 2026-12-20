"use client"

import { automatonSchema } from "@/lib/automata/validation/schema"
import {
  ConflictError,
  createProject,
  saveProject,
  updateProject,
  type ProjectRecord,
} from "@/lib/db"
import { useMachineStore } from "@/stores/machine-store"
import { useCallback, useEffect, useRef, useState } from "react"

export type SaveStatus =
  "idle" | "saving" | "saved" | "failed" | "conflict" | "unavailable"

export function useAutoSave(delay = 800) {
  const layoutRevision = useMachineStore((state) => state.layoutRevision)
  const documentRevision = useMachineStore((state) => state.documentRevision)
  const savedRevision = useMachineStore((state) => state.savedRevision)
  const [status, setStatus] = useState<SaveStatus>("idle")
  const [conflict, setConflict] = useState<ProjectRecord | null>(null)
  const queue = useRef(Promise.resolve(false))

  const persist = useCallback((force = false, opening = false) => {
    const document = useMachineStore.getState().documentRevision
    const active = () =>
      useMachineStore.getState().documentRevision === document
    queue.current = queue.current.then(async () => {
      if (!active()) return false
      const state = useMachineStore.getState()
      try {
        setStatus("saving")
        let version = state.projectVersion
        if (opening && state.projectId) {
          const record = await updateProject(state.projectId, {
            openedAt: new Date().toISOString(),
          })
          if (!active()) return false
          if (record && version && version !== record.updatedAt)
            throw new ConflictError(record)
          if (!record && version) throw new Error("project-deleted")
          version = record?.updatedAt ?? null
          if (record && state.layoutRevision === state.savedRevision) {
            state.markSaved(record.updatedAt, state.layoutRevision)
            setConflict(null)
            setStatus("saved")
            return true
          }
        }
        if (!automatonSchema.safeParse(state.machine).success) {
          setStatus("failed")
          return false
        }
        const record = state.projectId
          ? await saveProject(
              state.projectId,
              state.machine,
              force ? null : version,
            )
          : await createProject(state.machine)
        if (!active()) return false
        if (!state.projectId) state.setProject(record.id)
        state.markSaved(record.updatedAt, state.layoutRevision)
        setConflict(null)
        setStatus("saved")
        return true
      } catch (error) {
        if (!active()) return false
        if (error instanceof ConflictError) {
          setConflict(error.current)
          setStatus("conflict")
        } else if (
          error instanceof Error &&
          error.message === "storage-unavailable"
        ) {
          setStatus("unavailable")
        } else setStatus("failed")
        return false
      }
    })
    return queue.current
  }, [])

  useEffect(() => {
    if (useMachineStore.getState().documentRevision === documentRevision)
      void persist(false, true)
  }, [documentRevision, persist])

  useEffect(() => {
    if (layoutRevision === savedRevision) return
    const timer = window.setTimeout(() => void persist(), delay)
    return () => window.clearTimeout(timer)
  }, [layoutRevision, savedRevision, delay, persist])

  useEffect(() => {
    const flush = () => {
      const state = useMachineStore.getState()
      if (state.layoutRevision !== state.savedRevision) void persist()
    }
    window.addEventListener("pagehide", flush)
    return () => {
      window.removeEventListener("pagehide", flush)
      flush()
    }
  }, [persist])

  const saveNow = useCallback(() => persist(), [persist])
  const keepMine = useCallback(() => void persist(true), [persist])
  const takeTheirs = useCallback(() => {
    const store = useMachineStore.getState()
    if (!conflict || conflict.id !== store.projectId) return
    store.load(conflict.machine, conflict.id, store.input, conflict.updatedAt)
    setConflict(null)
    setStatus("saved")
  }, [conflict])

  return {
    status:
      status === "saved" && savedRevision !== layoutRevision
        ? "saving"
        : status,
    conflict,
    saveNow,
    keepMine,
    takeTheirs,
  }
}
