import type { Diagram } from "@/lib/automata/layout/diagram"

type Props = {
  edge: Diagram["edges"][number]
  active: boolean
  problem?: string
  editable: boolean
  marker: string
}

export function TransitionShape({
  edge,
  active,
  problem,
  editable,
  marker,
}: Props) {
  const { geometry, label, shown, from, to } = edge
  const tone = active ? "accent" : problem ? "danger" : "secondary"
  const color = "var(--" + tone + ")"
  return (
    <g
      data-from={from}
      data-to={to}
      className={editable ? "cursor-pointer" : "pointer-events-none"}
    >
      {(problem || label !== shown) && (
        <title>{[label, problem].filter(Boolean).join(" — ")}</title>
      )}
      <path
        d={geometry.path}
        fill="none"
        stroke={color}
        strokeWidth={active ? 2.25 : 1.5}
        strokeDasharray={problem && !active ? "5 4" : undefined}
        markerEnd={"url(#" + marker + "-" + tone + ")"}
        className={active ? "current-edge" : undefined}
      />
      {editable && (
        <path
          d={geometry.path}
          fill="none"
          stroke="transparent"
          strokeWidth="18"
        />
      )}
      <text
        x={geometry.label.x.toFixed(3)}
        y={geometry.label.y.toFixed(3)}
        textAnchor="middle"
        dominantBaseline="central"
        className="font-mono select-none"
        fontSize="15"
        fill={active || problem ? color : "var(--foreground)"}
        stroke="var(--surface)"
        strokeWidth="5"
        strokeLinejoin="round"
        paintOrder="stroke"
      >
        {shown}
      </text>
    </g>
  )
}
