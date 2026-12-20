"use client"

import {
  runAlgorithm,
  type AlgorithmRequest,
  type AlgorithmResponse,
} from "@/lib/automata/run"
import { useCallback, useEffect, useRef, useState } from "react"

type State =
  | { status: "idle" }
  | { status: "running" }
  | { status: "done"; response: AlgorithmResponse; request: AlgorithmRequest }

export function useAlgorithm() {
  const worker = useRef<Worker | null>(null)
  const counter = useRef(0)
  const [state, setState] = useState<State>({ status: "idle" })

  const stop = useCallback(() => {
    worker.current?.terminate()
    worker.current = null
    counter.current++
    setState({ status: "idle" })
  }, [])

  useEffect(() => () => worker.current?.terminate(), [])

  const run = useCallback((request: AlgorithmRequest) => {
    const id = ++counter.current
    setState({ status: "running" })
    const fallback = () => {
      if (id !== counter.current) return
      worker.current?.terminate()
      worker.current = null
      setState({ status: "done", response: runAlgorithm(request), request })
    }
    if (typeof Worker === "undefined") return fallback()
    try {
      worker.current ??= new Worker(
        new URL("../workers/automata.worker.ts", import.meta.url),
        { type: "module" },
      )
      worker.current.onmessage = (
        event: MessageEvent<{ id: number; response: AlgorithmResponse }>,
      ) => {
        if (event.data.id !== counter.current) return
        setState({ status: "done", response: event.data.response, request })
      }
      worker.current.onerror = fallback
      worker.current.postMessage({ id, request })
    } catch {
      fallback()
    }
  }, [])

  return { state, run, stop }
}
