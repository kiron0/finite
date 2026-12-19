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
    if (typeof Worker === "undefined") {
      setState({ status: "done", response: runAlgorithm(request), request })
      return
    }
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
    worker.current.onerror = () => {
      if (id !== counter.current) return
      setState({ status: "done", response: runAlgorithm(request), request })
    }
    worker.current.postMessage({ id, request })
  }, [])

  return { state, run, stop }
}
