"use client"

import { cn } from "@/lib/utils"
import type { Automaton } from "@/types/automata"
import {
  Background,
  BackgroundVariant,
  BaseEdge,
  Controls,
  getViewportForBounds,
  Handle,
  MarkerType,
  Position,
  ReactFlow,
  useInternalNode,
  useInternalNodes,
  useNodesState,
  useReactFlow,
  useViewportStore,
} from "@xyflow/react"
import type {
  Edge,
  EdgeProps,
  InternalNode,
  Node,
  NodeProps,
} from "@xyflow/react"
import { ArrowRight } from "lucide-react"
import { useTranslations } from "next-intl"
import {
  memo,
  useEffect,
  useEffectEvent,
  useMemo,
  useRef,
  useState,
} from "react"

type StateData = {
  label: string
  initial: boolean
  accepting: boolean
  active: boolean
  aria: string
}
type StateNode = Node<StateData, "finit">
type GraphEdge = Edge<
  { curved: boolean; active: boolean; initial: boolean; neighbors: string[] },
  "finit"
>
type Point = { x: number; y: number }

const size = 56
const radius = size / 2
const glyph = 9.6

const StateShape = memo(function StateShape({ data }: NodeProps<StateNode>) {
  return (
    <div
      aria-label={data.aria}
      className={cn(
        "relative grid size-14 place-items-center rounded-full border-2 border-foreground bg-surface font-mono text-base text-foreground transition-[border-color,background-color,color,box-shadow] duration-200",
        data.active &&
          "border-accent bg-highlight text-accent shadow-[0_0_0_5px_color-mix(in_oklch,var(--accent)_16%,transparent)]",
      )}
    >
      <Handle
        type="target"
        position={Position.Left}
        isConnectable={false}
        className="finit-handle"
      />
      <Handle
        type="source"
        position={Position.Right}
        isConnectable={false}
        className="finit-handle"
      />
      {data.initial && (
        <ArrowRight
          aria-hidden="true"
          className="absolute top-1/2 -left-7 size-5 -translate-y-1/2 text-secondary"
        />
      )}
      {data.accepting && (
        <span
          aria-hidden="true"
          className="absolute inset-1 rounded-full border-[1.5px] border-current"
        />
      )}
      <span
        className="relative block w-full truncate px-2.5 text-center"
        title={data.label}
      >
        {data.label}
      </span>
    </div>
  )
})

function centerOf(node: InternalNode | undefined): Point | null {
  if (!node) return null
  const { x, y } = node.internals.positionAbsolute
  return {
    x: x + (node.measured.width ?? node.width ?? size) / 2,
    y: y + (node.measured.height ?? node.height ?? size) / 2,
  }
}

function toward(from: Point, to: Point, distance: number): Point {
  const length = Math.hypot(to.x - from.x, to.y - from.y) || 1
  return {
    x: from.x + ((to.x - from.x) / length) * distance,
    y: from.y + ((to.y - from.y) / length) * distance,
  }
}

const loopDirections = [-90, -45, -135, 0, 180, 45, 135, 90].map(
  (degrees) => (degrees * Math.PI) / 180,
)

function gap(a: number, b: number) {
  const difference = Math.abs(a - b) % (2 * Math.PI)
  return difference > Math.PI ? 2 * Math.PI - difference : difference
}

function loopAngle(center: Point, others: Point[], initial: boolean) {
  const angles = others
    .filter((point) => Math.hypot(point.x - center.x, point.y - center.y) > 1)
    .map((point) => Math.atan2(point.y - center.y, point.x - center.x))
  if (initial) angles.push(Math.PI)
  if (!angles.length) return loopDirections[0]
  const clearance = (direction: number) =>
    Math.min(...angles.map((angle) => gap(angle, direction)))
  const roomy = loopDirections.find(
    (direction) => clearance(direction) >= (Math.PI * 7) / 18,
  )
  if (roomy !== undefined) return roomy
  return loopDirections.reduce((best, direction) =>
    clearance(direction) > clearance(best) + 0.05 ? direction : best,
  )
}

function shortLabel(label: unknown) {
  const text = typeof label === "string" ? label : ""
  return {
    full: text,
    shown: text.length > 10 ? text.slice(0, 9) + "…" : text,
  }
}

function EdgeLabel({
  at,
  text,
  active,
}: {
  at: Point
  text: { full: string; shown: string }
  active: boolean
}) {
  return (
    <text
      x={at.x}
      y={at.y}
      textAnchor="middle"
      dominantBaseline="central"
      className="pointer-events-none font-mono select-none"
      fontSize="15"
      fill={active ? "var(--accent)" : "var(--foreground)"}
      stroke="var(--surface)"
      strokeWidth="5"
      strokeLinejoin="round"
      paintOrder="stroke"
    >
      {text.full !== text.shown && <title>{text.full}</title>}
      {text.shown}
    </text>
  )
}

function TransitionShape({
  id,
  source,
  target,
  markerEnd,
  data,
  label,
}: EdgeProps<GraphEdge>) {
  const start = centerOf(useInternalNode(source))
  const end = centerOf(useInternalNode(target))
  const neighbors = useInternalNodes(data?.neighbors ?? noItems)
  if (!start || !end) return null
  const text = shortLabel(label)
  const width = text.shown.length * glyph
  const active = Boolean(data?.active)
  const style = {
    stroke: active ? "var(--accent)" : "var(--secondary)",
    strokeWidth: active ? 2.25 : 1.5,
  }
  let path: string
  let at: Point
  if (source === target) {
    const angle = loopAngle(
      start,
      neighbors.map(centerOf).filter((point) => point !== null),
      Boolean(data?.initial),
    )
    const unit = (offset: number, distance: number) => ({
      x: start.x + Math.cos(angle + offset) * distance,
      y: start.y + Math.sin(angle + offset) * distance,
    })
    const from = unit(-0.5, radius)
    const to = unit(0.5, radius)
    const first = unit(-0.75, radius * 2.7)
    const second = unit(0.75, radius * 2.7)
    path = `M ${from.x},${from.y} C ${first.x},${first.y} ${second.x},${second.y} ${to.x},${to.y}`
    const reach =
      radius * 1.7 +
      12 +
      Math.abs(Math.cos(angle)) * (width / 2) +
      Math.abs(Math.sin(angle)) * 2
    at = {
      x: start.x + Math.cos(angle) * reach,
      y: start.y + Math.sin(angle) * reach,
    }
  } else {
    const dx = end.x - start.x
    const dy = end.y - start.y
    const length = Math.hypot(dx, dy)
    if (length < radius * 2 + 4) return null
    let nx = -dy / length
    let ny = dx / length
    const bend = data?.curved ? Math.min(46, length * 0.3) : 0
    const control = {
      x: (start.x + end.x) / 2 + nx * bend,
      y: (start.y + end.y) / 2 + ny * bend,
    }
    const from = toward(start, control, radius)
    const to = toward(end, control, radius)
    path = `M ${from.x},${from.y} Q ${control.x},${control.y} ${to.x},${to.y}`
    if (!data?.curved && ny > 0) {
      nx = -nx
      ny = -ny
    }
    const offset = 11 + Math.abs(nx) * (width / 2)
    at = {
      x: 0.25 * from.x + 0.5 * control.x + 0.25 * to.x + nx * offset,
      y: 0.25 * from.y + 0.5 * control.y + 0.25 * to.y + ny * offset,
    }
  }
  return (
    <>
      <BaseEdge
        id={id}
        path={path}
        markerEnd={markerEnd}
        className={active ? "current-edge" : undefined}
        style={style}
        interactionWidth={0}
      />
      <EdgeLabel at={at} text={text} active={active} />
    </>
  )
}

const fitOptions = {
  padding: { x: "40px", top: "56px", bottom: "56px" },
  minZoom: 0.05,
  maxZoom: 1.25,
} as const
const nodeTypes = { finit: StateShape }
const edgeTypes = { finit: TransitionShape }
const noItems: string[] = []

function FitDiagram({
  layout,
  preview,
  animate,
}: {
  layout: string
  preview: boolean
  animate: boolean
}) {
  const { getNodesBounds, getNodes, setViewport, viewportInitialized } =
    useReactFlow()
  const width = useViewportStore((s) => s.width)
  const height = useViewportStore((s) => s.height)
  const fitted = useRef(false)
  function center(smooth = false) {
    const nodes = getNodes()
    if (!nodes.length) return
    const viewport = getViewportForBounds(
      getNodesBounds(nodes),
      width,
      height,
      fitOptions.minZoom,
      fitOptions.maxZoom,
      fitOptions.padding,
    )
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    void setViewport(viewport, {
      duration: smooth && !reduce ? 240 : 0,
    })
  }
  const refit = useEffectEvent(() => {
    center(animate && fitted.current)
    fitted.current = true
  })
  useEffect(() => {
    if (!viewportInitialized || !width || !height) return
    const frame = requestAnimationFrame(() => refit())
    return () => cancelAnimationFrame(frame)
  }, [viewportInitialized, layout, width, height])
  return preview ? null : (
    <Controls
      fitViewOptions={fitOptions}
      orientation="horizontal"
      showInteractive={false}
      onFitView={() => center(true)}
    />
  )
}

export function Canvas({
  machine,
  active = noItems,
  traversed = noItems,
  onMove,
  preview = false,
  animate = false,
}: {
  machine: Automaton
  active?: string[]
  traversed?: string[]
  preview?: boolean
  animate?: boolean
  onMove?: (id: string, position: { x: number; y: number }) => void
}) {
  const t = useTranslations("simulator")
  const activeIds = useMemo(() => new Set(active), [active])
  const derived = useMemo<StateNode[]>(
    () =>
      machine.states.map((state) => ({
        id: state.id,
        width: size,
        height: size,
        type: "finit",
        position: state.position,
        data: {
          label: state.label,
          initial: machine.initialStateId === state.id,
          accepting: state.isAccepting,
          active: activeIds.has(state.id),
          aria: t("stateOnCanvas", { state: state.label }),
        },
        ariaLabel: t("stateOnCanvas", { state: state.label }),
        selectable: false,
      })),
    [activeIds, machine.states, machine.initialStateId, t],
  )
  const [nodes, setNodes, onNodesChange] = useNodesState(derived)
  const [synced, setSynced] = useState(derived)
  if (synced !== derived) {
    setSynced(derived)
    setNodes((previous) => {
      const held = new Map(
        previous
          .filter((node) => node.dragging)
          .map((node) => [node.id, node.position]),
      )
      if (!held.size) return derived
      return derived.map((node) => {
        const position = held.get(node.id)
        return position ? { ...node, position, dragging: true } : node
      })
    })
  }
  const edges = useMemo<GraphEdge[]>(() => {
    const taken = new Set(traversed)
    const groups = new Map<string, typeof machine.transitions>()
    const adjacent = new Map<string, Set<string>>()
    for (const edge of machine.transitions) {
      const key = JSON.stringify([edge.from, edge.to])
      groups.set(key, [...(groups.get(key) ?? []), edge])
      if (edge.from !== edge.to) {
        for (const [a, b] of [
          [edge.from, edge.to],
          [edge.to, edge.from],
        ]) {
          const set = adjacent.get(a) ?? new Set<string>()
          set.add(b)
          adjacent.set(a, set)
        }
      }
    }
    return [...groups].map(([key, group]) => {
      const { from, to } = group[0]
      const active = group.some((edge) => taken.has(edge.id))
      return {
        id: key,
        source: from,
        target: to,
        type: "finit",
        label: [...new Set(group.map((edge) => edge.symbol ?? "ε"))].join(", "),
        zIndex: active ? 1 : 0,
        data: {
          curved: from !== to && groups.has(JSON.stringify([to, from])),
          active,
          initial: from === to && machine.initialStateId === from,
          neighbors: from === to ? [...(adjacent.get(from) ?? [])] : noItems,
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          width: 16,
          height: 16,
          color: active ? "var(--accent)" : "var(--secondary)",
        },
      }
    })
  }, [machine, traversed])
  const layout = useMemo(
    () =>
      JSON.stringify(
        derived.map((node) => (onMove ? node.id : [node.id, node.position])),
      ),
    [derived, onMove],
  )

  return (
    <div
      aria-label={t("diagram")}
      className="finit-canvas h-full min-w-0 overflow-hidden"
    >
      <ReactFlow<StateNode, GraphEdge>
        proOptions={{ hideAttribution: true }}
        nodes={nodes}
        edges={edges}
        onNodesChange={onMove ? onNodesChange : undefined}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        nodesDraggable={Boolean(onMove)}
        nodeDragThreshold={2}
        panOnDrag={!preview}
        zoomOnPinch={!preview}
        zoomOnDoubleClick={false}
        zoomOnScroll={!preview}
        panOnScroll={false}
        preventScrolling={!preview}
        nodesConnectable={false}
        elementsSelectable={false}
        edgesFocusable={false}
        nodesFocusable={false}
        minZoom={fitOptions.minZoom}
        maxZoom={2}
        fitView
        fitViewOptions={fitOptions}
        onNodeDragStop={(_, node) => onMove?.(node.id, node.position)}
        ariaLabelConfig={{
          "controls.ariaLabel": t("diagram"),
          "controls.zoomIn.ariaLabel": t("zoomIn"),
          "controls.zoomOut.ariaLabel": t("zoomOut"),
          "controls.fitView.ariaLabel": t("fit"),
        }}
      >
        {!preview && (
          <Background
            variant={BackgroundVariant.Dots}
            gap={20}
            size={1.25}
            color="var(--grid-dot)"
          />
        )}
        <FitDiagram preview={preview} layout={layout} animate={animate} />
      </ReactFlow>
    </div>
  )
}
