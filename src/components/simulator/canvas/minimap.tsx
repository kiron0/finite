import type { Diagram } from "@/lib/automata/layout/diagram"
import { stateRadius } from "@/lib/automata/layout/geometry"
import { useTranslations } from "next-intl"
import type { PointerEvent } from "react"
import {
  fitBounds,
  local,
  place,
  world,
  zoomAt,
  type Bounds,
  type Size,
  type Viewport,
} from "./viewport"

const size = { width: 160, height: 104 }

export function Minimap({
  diagram,
  bounds,
  view,
  screen,
  setView,
}: {
  diagram: Diagram
  bounds: Bounds
  view: Viewport
  screen: Size
  setView: (view: Viewport) => void
}) {
  const t = useTranslations("canvas")
  const map = fitBounds(bounds, size, true, false)
  const center = { x: screen.width / 2, y: screen.height / 2 }
  function pan(event: PointerEvent<SVGSVGElement>) {
    const target = world(local(event, event.currentTarget), map)
    setView(place(target, center, view.zoom))
  }
  return (
    <svg
      aria-label={t("minimap")}
      role="img"
      className="absolute top-16 right-3 cursor-crosshair touch-none rounded-lg border bg-surface"
      {...size}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId)
        pan(event)
      }}
      onPointerMove={(event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) pan(event)
      }}
      onWheel={(event) =>
        setView(zoomAt(view, center, Math.exp(-event.deltaY * 0.002)))
      }
    >
      <g transform={`translate(${map.x} ${map.y}) scale(${map.zoom})`}>
        {diagram.edges.map((edge) => (
          <path
            key={edge.key}
            d={edge.geometry.path}
            fill="none"
            stroke="var(--secondary)"
            vectorEffect="non-scaling-stroke"
          />
        ))}
        {[...diagram.centers].map(([id, center]) => (
          <circle
            key={id}
            cx={center.x}
            cy={center.y}
            r={stateRadius}
            fill="var(--muted)"
            stroke="var(--foreground)"
            vectorEffect="non-scaling-stroke"
          />
        ))}
        <rect
          x={-view.x / view.zoom}
          y={-view.y / view.zoom}
          width={screen.width / view.zoom}
          height={screen.height / view.zoom}
          fill="var(--accent)"
          fillOpacity=".12"
          stroke="var(--accent)"
          vectorEffect="non-scaling-stroke"
        />
      </g>
    </svg>
  )
}
