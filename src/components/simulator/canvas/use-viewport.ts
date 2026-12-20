import type { Point } from "@/lib/automata/layout/geometry"
import { useEditorStore } from "@/stores/editor-store"
import { useEffect, useRef, useState } from "react"
import {
  fitBounds,
  local,
  world,
  zoomAt,
  type Bounds,
  type Viewport,
} from "./viewport"

export function useViewport(
  bounds: Bounds,
  layout: string,
  preview: boolean,
  editable: boolean,
  hasToolbar: boolean,
) {
  const pane = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ width: 0, height: 0 })
  const { width, height } = size
  const center = { x: width / 2, y: height / 2 }
  const [frame, setFrame] = useState({ layout, size, hasToolbar })
  const [view, setView] = useState<Viewport>({ x: 0, y: 0, zoom: 1 })
  // Fit before painting a new layout, but keep the user's view during edits.
  if (
    frame.layout !== layout ||
    frame.size !== size ||
    frame.hasToolbar !== hasToolbar
  ) {
    setFrame({ layout, size, hasToolbar })
    setView(fitBounds(bounds, size, preview, hasToolbar))
  }
  useEffect(() => {
    const element = pane.current!
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      setSize({ width, height })
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    if (!editable) return
    const store = useEditorStore.getState()
    store.setView({
      fit: () => setView(fitBounds(bounds, size, preview, hasToolbar)),
      reset: () => setView({ x: width / 2, y: height / 2, zoom: 1 }),
      center: () => world({ x: width / 2, y: height / 2 }, view),
    })
    return () => store.setView(null)
  }, [editable, bounds, size, preview, width, height, view, hasToolbar])
  useEffect(() => {
    if (preview) return
    const element = pane.current!
    function wheel(event: WheelEvent) {
      event.preventDefault()
      const at = local(event, element)
      const delta = event.deltaY * (event.deltaMode === 1 ? 16 : 1)
      setView((current) =>
        zoomAt(current, at, Math.exp(-delta * (event.ctrlKey ? 0.01 : 0.002))),
      )
    }
    element.addEventListener("wheel", wheel, { passive: false })
    return () => element.removeEventListener("wheel", wheel)
  }, [preview])
  function zoom(factor: number, at: Point = center) {
    setView((current) => zoomAt(current, at, factor))
  }
  return { pane, view, setView, zoom, size, center }
}
