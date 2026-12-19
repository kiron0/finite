"use client"

import { cn } from "@/lib/utils"
import type { Automaton } from "@/types/automata"
import {
  Background,
  BackgroundVariant,
  BaseEdge,
  Controls,
  Handle,
  MarkerType,
  Position,
  ReactFlow,
} from "@xyflow/react"
import type { Edge, EdgeProps, Node, NodeProps } from "@xyflow/react"
import { ArrowRight } from "lucide-react"
import { useTranslations } from "next-intl"
import { useMemo, useState } from "react"

type StateNode = Node<
  {
    label: string
    initial: boolean
    accepting: boolean
    active: boolean
    aria: string
  },
  "finit"
>
type GraphEdge = Edge<
  { loop: boolean; curved: boolean; active: boolean },
  "finit"
>

function StateShape({ data }: NodeProps<StateNode>) {
  return (
    <div
      aria-label={data.aria}
      className={cn(
        "relative grid size-14 place-items-center rounded-full border-2 border-secondary bg-surface font-book text-lg text-foreground",
        data.active &&
          "border-accent bg-accent text-background ring-4 ring-accent/20",
      )}
    >
      <Handle type="target" position={Position.Left} className="opacity-0" />
      <Handle type="source" position={Position.Right} className="opacity-0" />
      {data.initial && (
        <span
          aria-hidden="true"
          className="absolute top-1/2 -left-6 -translate-y-1/2 font-sans text-xl text-secondary"
        >
          <ArrowRight className="size-5" />
        </span>
      )}
      {data.accepting && (
        <span
          aria-hidden="true"
          className="absolute inset-1 rounded-full border border-current"
        />
      )}
      <span
        className="relative block w-full truncate px-2 text-center"
        title={data.label}
      >
        {data.label}
      </span>
    </div>
  )
}
function TransitionShape(props: EdgeProps<GraphEdge>) {
  const { id, sourceX, sourceY, targetX, targetY, markerEnd, data, label } =
    props
  let path: string
  let labelX: number
  let labelY: number
  if (data?.loop) {
    const x = (sourceX + targetX) / 2
    const y = sourceY - 23
    path = `M ${x + 18},${y} C ${x + 61},${y - 60} ${x - 61},${y - 60} ${x - 18},${y}`
    labelX = x
    labelY = y - 51
  } else {
    // The handles sit on the right and left rims of the 56px states.
    // Route opposite directions on separate sides of the center line.
    const radius = 28
    const fromX = sourceX - radius
    const toX = targetX + radius
    const angle = Math.atan2(targetY - sourceY, toX - fromX)
    const dx = Math.cos(angle)
    const dy = Math.sin(angle)
    const offset = data?.curved ? 10 : 0
    const inset = Math.sqrt(radius ** 2 - offset ** 2)
    const sx = fromX + dx * inset + dy * offset
    const sy = sourceY + dy * inset - dx * offset
    const tx = toX - dx * inset + dy * offset
    const ty = targetY - dy * inset - dx * offset
    const bend = data?.curved ? 38 : 0
    const mx = (sx + tx) / 2
    const my = (sy + ty) / 2
    path = `M ${sx},${sy} Q ${mx + dy * bend},${my - dx * bend} ${tx},${ty}`
    labelX = mx + dy * (bend / 2 + 13)
    labelY = my - dx * (bend / 2 + 13) + 5
  }
  return (
    <>
      <BaseEdge
        id={id}
        path={path}
        markerEnd={markerEnd}
        style={{
          stroke: data?.active ? "var(--accent)" : "var(--secondary)",
          strokeWidth: data?.active ? 3 : 1.5,
        }}
      />
      <text
        x={labelX}
        y={labelY}
        textAnchor="middle"
        fontSize="14"
        fill={data?.active ? "var(--accent)" : "var(--foreground)"}
        stroke="var(--paper)"
        strokeWidth="4"
        paintOrder="stroke"
      >
        {label}
      </text>
    </>
  )
}
const fitOptions = {
  padding: { x: "40px", top: "84px", bottom: "60px" },
  maxZoom: 1.25,
} as const
const nodeTypes = { finit: StateShape }
const edgeTypes = { finit: TransitionShape }
const noItems: string[] = []

export function Canvas({
  machine,
  active = noItems,
  traversed = noItems,
  onMove,
}: {
  machine: Automaton
  active?: string[]
  traversed?: string[]
  onMove: (id: string, position: { x: number; y: number }) => void
}) {
  const t = useTranslations("simulator")
  const [moving, setMoving] = useState<{
    id: string
    position: { x: number; y: number }
  } | null>(null)
  const nodes = useMemo<StateNode[]>(
    () =>
      machine.states.map((state) => ({
        id: state.id,
        type: "finit",
        position: moving?.id === state.id ? moving.position : state.position,
        data: {
          label: state.label,
          initial: machine.initialStateId === state.id,
          accepting: state.isAccepting,
          active: active.includes(state.id),
          aria: t("stateOnCanvas", { state: state.label }),
        },
        ariaLabel: t("stateOnCanvas", { state: state.label }),
        selectable: false,
      })),
    [active, machine, moving, t],
  )
  const edges = useMemo<GraphEdge[]>(() => {
    const groups = new Map<string, typeof machine.transitions>()
    for (const edge of machine.transitions) {
      const key = JSON.stringify([edge.from, edge.to])
      groups.set(key, [...(groups.get(key) ?? []), edge])
    }
    return [...groups].map(([key, group]) => {
      const { from, to } = group[0]
      const active = group.some((edge) => traversed.includes(edge.id))
      return {
        id: key,
        source: from,
        target: to,
        type: "finit",
        label: [...new Set(group.map((edge) => edge.symbol ?? "ε"))].join(", "),
        data: {
          loop: from === to,
          curved: groups.has(JSON.stringify([to, from])),
          active,
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: active ? "var(--accent)" : "var(--secondary)",
        },
      }
    })
  }, [machine, traversed])

  return (
    <div
      aria-label={t("diagram")}
      className="h-64 min-w-0 overflow-hidden bg-paper sm:h-[clamp(17rem,37vh,26rem)]"
    >
      <ReactFlow<StateNode, GraphEdge>
        proOptions={{ hideAttribution: true }}
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        nodesConnectable={false}
        edgesFocusable={false}
        nodesFocusable={false}
        minZoom={0.1}
        maxZoom={2}
        fitView
        fitViewOptions={fitOptions}
        onNodeDrag={(_, node) =>
          setMoving({ id: node.id, position: node.position })
        }
        onNodeDragStop={(_, node) => {
          onMove(node.id, node.position)
          setMoving(null)
        }}
        panOnScroll={false}
        zoomOnScroll={false}
        preventScrolling={false}
        ariaLabelConfig={{
          "controls.ariaLabel": t("diagram"),
          "controls.zoomIn.ariaLabel": t("zoomIn"),
          "controls.zoomOut.ariaLabel": t("zoomOut"),
          "controls.fitView.ariaLabel": t("fit"),
        }}
      >
        <Background
          variant={BackgroundVariant.Lines}
          gap={24}
          lineWidth={1}
          color="var(--grid)"
        />
        <Controls
          fitViewOptions={fitOptions}
          orientation="horizontal"
          showInteractive={false}
        />
      </ReactFlow>
    </div>
  )
}
