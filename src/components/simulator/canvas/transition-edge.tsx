"use client"

import {
  edgePath,
  labelGlyph,
  loopAngle,
  loopPath,
  shortLabel,
  type Point,
} from "@/lib/automata/layout/geometry"
import { BaseEdge, useInternalNode, useInternalNodes } from "@xyflow/react"
import type { Edge, EdgeProps, InternalNode } from "@xyflow/react"

export type EdgeData = {
  curved: boolean
  active: boolean
  initial: boolean
  neighbors: string[]
  problem: string | null
  editable: boolean
}
export type GraphEdge = Edge<EdgeData, "finit">

const size = 56
const none: string[] = []

export function centerOf(node: InternalNode | undefined): Point | null {
  if (!node) return null
  const { x, y } = node.internals.positionAbsolute
  return {
    x: x + (node.measured.width ?? node.width ?? size) / 2,
    y: y + (node.measured.height ?? node.height ?? size) / 2,
  }
}

export function TransitionShape({
  id,
  source,
  target,
  markerEnd,
  data,
  label,
}: EdgeProps<GraphEdge>) {
  const start = centerOf(useInternalNode(source))
  const end = centerOf(useInternalNode(target))
  const neighbors = useInternalNodes(data?.neighbors ?? none)
  if (!start || !end) return null
  const full = typeof label === "string" ? label : ""
  const shown = shortLabel(full)
  const width = shown.length * labelGlyph
  const active = Boolean(data?.active)
  const problem = data?.problem ?? null
  const geometry =
    source === target
      ? loopPath(
          start,
          loopAngle(
            start,
            neighbors.map(centerOf).filter((point) => point !== null),
            Boolean(data?.initial),
          ),
          width,
        )
      : edgePath(start, end, Boolean(data?.curved), width)
  if (!geometry) return null
  const color = active
    ? "var(--accent)"
    : problem
      ? "var(--danger)"
      : "var(--secondary)"
  return (
    <>
      <BaseEdge
        id={id}
        path={geometry.path}
        markerEnd={markerEnd}
        className={active ? "current-edge" : undefined}
        style={{
          stroke: color,
          strokeWidth: active ? 2.25 : 1.5,
          strokeDasharray: problem && !active ? "5 4" : undefined,
        }}
        interactionWidth={data?.editable ? 18 : 0}
      />
      <text
        x={geometry.label.x}
        y={geometry.label.y}
        textAnchor="middle"
        dominantBaseline="central"
        className={
          data?.editable
            ? "cursor-pointer font-mono select-none"
            : "pointer-events-none font-mono select-none"
        }
        fontSize="15"
        fill={
          active
            ? "var(--accent)"
            : problem
              ? "var(--danger)"
              : "var(--foreground)"
        }
        stroke="var(--surface)"
        strokeWidth="5"
        strokeLinejoin="round"
        paintOrder="stroke"
      >
        {(problem || full !== shown) && (
          <title>{[full, problem].filter(Boolean).join(" — ")}</title>
        )}
        {shown}
      </text>
    </>
  )
}
