"use client"

import {
  ConflictError,
  createProject,
  getProject,
  saveProject,
  updateProject,
  type ProjectRecord,
} from "@/lib/db"
import { useMachineStore } from "@/stores/machine-store"
import { useCallback, useEffect, useRef, useState } from "react"

export type SaveStatus =
  "idle" | "saving" | "saved" | "failed" | "conflict" | "unavailable"

export function useAutoSave(delay = 800) {
  const machine = useMachineStore((state) => state.machine)
  const layoutRevision = useMachineStore((state) => state.layoutRevision)
  const projectId = useMachineStore((state) => state.projectId)
  const [status, setStatus] = useState<SaveStatus>("idle")
  const [conflict, setConflict] = useState<ProjectRecord | null>(null)
  const known = useRef<string | null>(null)
  const ready = useRef(false)

  const creating = useRef<Promise<unknown> | null>(null)

  const persist = useCallback(async (force = false) => {
    if (creating.current) await creating.current.catch(() => undefined)
    const state = useMachineStore.getState()
    try {
      setStatus("saving")
      if (!state.projectId) {
        const pending = createProject(state.machine)
        creating.current = pending
        const record = await pending.finally(() => {
          creating.current = null
        })
        known.current = record.updatedAt
        useMachineStore.getState().setProject(record.id)
      } else {
        const record = await saveProject(
          state.projectId,
          state.machine,
          force ? null : known.current,
        )
        known.current = record.updatedAt
      }
      state.markSaved()
      setConflict(null)
      setStatus("saved")
    } catch (error) {
      if (error instanceof ConflictError) {
        setConflict(error.current)
        setStatus("conflict")
      } else if (
        error instanceof Error &&
        error.message === "storage-unavailable"
      ) {
        setStatus("unavailable")
      } else setStatus("failed")
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    void (async () => {
      try {
        const id = useMachineStore.getState().projectId
        if (id) {
          const record = await getProject(id)
          if (cancelled) return
          known.current = record?.updatedAt ?? null
          if (record)
            await updateProject(id, { openedAt: new Date().toISOString() })
        }
        if (cancelled) return
        ready.current = true
        if (!id) await persist()
      } catch {
        if (!cancelled) setStatus("unavailable")
      }
    })()
    return () => {
      cancelled = true
    }
  }, [projectId, persist])

  const pending = useRef(false)
  useEffect(() => {
    if (!ready.current) return
    pending.current = true
    const timer = window.setTimeout(() => {
      pending.current = false
      void persist()
    }, delay)
    return () => window.clearTimeout(timer)
  }, [layoutRevision, machine.name, delay, persist])
  useEffect(() => {
    const flush = () => {
      if (!pending.current) return
      pending.current = false
      void persist()
    }
    window.addEventListener("pagehide", flush)
    return () => {
      window.removeEventListener("pagehide", flush)
      flush()
    }
  }, [persist])

  const saveNow = useCallback(() => void persist(), [persist])
  const keepMine = useCallback(() => void persist(true), [persist])
  const takeTheirs = useCallback(() => {
    if (!conflict) return
    known.current = conflict.updatedAt
    useMachineStore.getState().load(conflict.machine)
    setConflict(null)
    setStatus("saved")
  }, [conflict])

  return { status, conflict, saveNow, keepMine, takeTheirs }
}
