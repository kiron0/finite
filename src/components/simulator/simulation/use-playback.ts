"use client"

import type { SimulationResult } from "@/types/simulation"
import { useEffect, useState } from "react"

export function usePlayback(
  result: SimulationResult | null,
  identity: string | SimulationResult | null = result,
) {
  const last = Math.max(0, (result?.steps.length ?? 0) - 1)
  const [speed, setSpeed] = useState(1)
  const [cursor, setCursor] = useState({
    identity,
    position: last,
    playing: false,
  })
  // A new input or machine opens at its complete path, ready for replay.
  if (cursor.identity !== identity)
    setCursor({ identity, position: last, playing: false })
  const { position, playing } = cursor
  useEffect(() => {
    if (!playing || position >= last) return
    const timer = window.setTimeout(
      () =>
        setCursor({
          identity,
          position: position + 1,
          playing: position + 1 < last,
        }),
      1000 / speed,
    )
    return () => window.clearTimeout(timer)
  }, [last, playing, position, identity, speed])
  function seek(position: number) {
    setCursor({ identity, position, playing: false })
  }
  function run() {
    setCursor({ identity, position: 0, playing: last > 0 })
  }
  function toggle() {
    if (position === last) run()
    else setCursor({ identity, position, playing: !playing })
  }
  return { position, playing, speed, setSpeed, seek, run, toggle, last }
}
