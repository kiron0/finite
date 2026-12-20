import type { Diagram } from "@/lib/automata/layout/diagram"
import {
  labelGlyph,
  stateRadius,
  type Point,
} from "@/lib/automata/layout/geometry"

export type Viewport = Point & { zoom: number }
export type Size = { width: number; height: number }
export type Bounds = Point & Size
export const gridSize = 20

export function boundsOf(
  { centers, edges }: Diagram,
  initial: string | null,
): Bounds {
  if (!centers.size) return { x: 0, y: 0, width: 0, height: 0 }
  let left = Infinity,
    top = Infinity,
    right = -Infinity,
    bottom = -Infinity
  function include({ x, y }: Point, dx: number, dy: number) {
    left = Math.min(left, x - dx)
    top = Math.min(top, y - dy)
    right = Math.max(right, x + dx)
    bottom = Math.max(bottom, y + dy)
  }
  for (const [id, center] of centers) {
    include(center, stateRadius + 5, stateRadius + 5)
    if (id === initial) left = Math.min(left, center.x - stateRadius - 28)
  }
  for (const { geometry, shown } of edges)
    include(geometry.label, (shown.length * labelGlyph) / 2 + 3, 12)
  return { x: left, y: top, width: right - left, height: bottom - top }
}

export function world(point: Point, view: Viewport) {
  return {
    x: (point.x - view.x) / view.zoom,
    y: (point.y - view.y) / view.zoom,
  }
}

export function midpoint(a: Point, b: Point) {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
}

export function place(center: Point, at: Point, zoom: number): Viewport {
  return { x: at.x - center.x * zoom, y: at.y - center.y * zoom, zoom }
}

export function zoomAt(view: Viewport, at: Point, factor: number, origin = at) {
  return place(
    world(origin, view),
    at,
    Math.max(0.05, Math.min(2, view.zoom * factor)),
  )
}

export function fitBounds(
  bounds: Bounds,
  { width, height }: Size,
  preview: boolean,
  hasToolbar: boolean,
) {
  // In landscape, leave room beside the diagram for the zoom controls.
  const wide = !preview && height < 260 && width >= 480
  const top = preview ? 10 : hasToolbar ? (wide ? 54 : 64) : 20
  const bottom = preview || wide ? 10 : 56
  const horizontal = wide ? 216 : preview ? 24 : 32
  const zoom = bounds.width
    ? Math.max(
        0.05,
        Math.min(
          preview ? 1 : 1.25,
          (width - horizontal) / bounds.width,
          (height - top - bottom) / bounds.height,
        ),
      )
    : 1
  return place(
    { x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height / 2 },
    { x: width / 2, y: (height + top - bottom) / 2 },
    zoom,
  )
}

export function local(
  event: { clientX: number; clientY: number },
  element: Element,
) {
  const rect = element.getBoundingClientRect()
  return { x: event.clientX - rect.left, y: event.clientY - rect.top }
}

export function snapPoint({ x, y }: Point, snap: boolean) {
  return snap
    ? {
        x: Math.round(x / gridSize) * gridSize,
        y: Math.round(y / gridSize) * gridSize,
      }
    : { x, y }
}
