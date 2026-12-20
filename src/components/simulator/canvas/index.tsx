"use client"

import { Minus, Plus } from "@/components/icons"
import { useEditorStore } from "@/stores/editor-store"
import { useMachineStore } from "@/stores/machine-store"
import { usePreferences } from "@/stores/preferences-store"
import type { Automaton, Position } from "@/types/automata"
import {
  Background,
  BackgroundVariant,
  ControlButton,
  Controls,
  getViewportForBounds,
  MarkerType,
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  useNodesState,
  useReactFlow,
  useViewportStore,
} from "@xyflow/react"
import { useTranslations } from "next-intl"
import { useEffect, useEffectEvent, useMemo, useRef, useState } from "react"
import { useCommands } from "../commands"
import { CanvasToolbar } from "./canvas-toolbar"
import { CanvasMenu } from "./context-menu"
import { StateShape, type StateNode } from "./state-node"
import { SymbolEditor } from "./symbol-editor"
import { TransitionShape, type GraphEdge } from "./transition-edge"

export type CanvasProblems = {
  states: ReadonlyMap<string, string>
  transitions: ReadonlyMap<string, string>
  muted: ReadonlySet<string>
}

type CanvasProps = {
  machine: Automaton
  active?: string[]
  traversed?: string[]
  preview?: boolean
  animate?: boolean
  editable?: boolean
  problems?: CanvasProblems
}

const size = 56
const fitOptions = {
  padding: { x: "40px", top: "64px", bottom: "56px" },
  minZoom: 0.05,
  maxZoom: 1.25,
} as const
const previewFit = {
  padding: { x: "24px", top: "40px", bottom: "16px" },
  minZoom: 0.05,
  maxZoom: 1,
} as const
const flowTypes = {
  nodeTypes: { finit: StateShape },
  edgeTypes: { finit: TransitionShape },
}
const noItems: string[] = []
const noProblems: CanvasProblems = {
  states: new Map(),
  transitions: new Map(),
  muted: new Set(),
}
const multiSelect = ["Shift", "Meta", "Control"]

function FitDiagram({
  layout,
  preview,
  animate,
  register,
}: {
  layout: string
  preview: boolean
  animate: boolean
  register: boolean
}) {
  const {
    getNodesBounds,
    getNodes,
    setViewport,
    viewportInitialized,
    getViewport,
    zoomIn,
    zoomOut,
  } = useReactFlow()
  const t = useTranslations("simulator")
  const width = useViewportStore((s) => s.width)
  const height = useViewportStore((s) => s.height)
  const fitted = useRef(false)
  const fit = preview ? previewFit : fitOptions
  function center(smooth = false) {
    const nodes = getNodes()
    if (!nodes.length) {
      void setViewport({ x: width / 2, y: height / 2, zoom: 1 })
      return
    }
    const viewport = getViewportForBounds(
      getNodesBounds(nodes),
      width,
      height,
      fit.minZoom,
      fit.maxZoom,
      fit.padding,
    )
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    void setViewport(viewport, { duration: smooth && !reduce ? 240 : 0 })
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
  const publish = useEffectEvent(() => {
    useEditorStore.getState().setView({
      fit: () => center(true),
      reset: () => void setViewport({ x: width / 2, y: height / 2, zoom: 1 }),
      center: () => {
        const viewport = getViewport()
        return {
          x: (width / 2 - viewport.x) / viewport.zoom,
          y: (height / 2 - viewport.y) / viewport.zoom,
        }
      },
    })
  })
  useEffect(() => {
    if (!register) return
    publish()
    return () => useEditorStore.getState().setView(null)
  }, [register, width, height])
  return preview ? null : (
    <Controls
      orientation="horizontal"
      showZoom={false}
      showInteractive={false}
      showFitView={false}
    >
      <ControlButton
        onClick={() => void zoomIn({ duration: 160 })}
        aria-label={t("zoomIn")}
        title={t("zoomIn")}
      >
        <Plus />
      </ControlButton>
      <ControlButton
        onClick={() => void zoomOut({ duration: 160 })}
        aria-label={t("zoomOut")}
        title={t("zoomOut")}
      >
        <Minus />
      </ControlButton>
    </Controls>
  )
}

function CanvasInner({
  machine,
  active = noItems,
  traversed = noItems,
  preview = false,
  animate = false,
  editable = false,
  problems = noProblems,
}: CanvasProps) {
  const t = useTranslations("simulator")
  const container = useRef<HTMLDivElement>(null)
  // Keep renderer identities stable for this canvas across Fast Refresh.
  const [{ nodeTypes, edgeTypes }] = useState(flowTypes)
  const flow = useReactFlow()
  const commands = useCommands()
  const moveMany = useMachineStore((state) => state.moveMany)
  const selected = useEditorStore((state) => state.selected)
  const select = useEditorStore((state) => state.select)
  const locked = useEditorStore((state) => state.locked)
  const symbolTarget = useEditorStore((state) => state.symbolTarget)
  const setSymbolTarget = useEditorStore((state) => state.setSymbolTarget)
  const setMenu = useEditorStore((state) => state.setMenu)
  const setEditing = useEditorStore((state) => state.setEditing)
  const grid = usePreferences((state) => state.grid)
  const snap = usePreferences((state) => state.snap)
  const minimap = usePreferences((state) => state.minimap)
  const editing = editable && !locked
  const activeIds = useMemo(() => new Set(active), [active])
  const selectedIds = useMemo(
    () => new Set(editable ? selected : noItems),
    [editable, selected],
  )
  const derived = useMemo<StateNode[]>(
    () =>
      machine.states.map((state) => ({
        id: state.id,
        width: size,
        height: size,
        type: "finit",
        position: state.position,
        selected: selectedIds.has(state.id),
        data: {
          label: state.label,
          initial: machine.initialStateId === state.id,
          accepting: state.isAccepting,
          active: activeIds.has(state.id),
          aria: t("stateOnCanvas", { state: state.label }),
          editable: editing,
          problem: problems.states.get(state.id) ?? null,
          muted: problems.muted.has(state.id),
        },
        ariaLabel: t("stateOnCanvas", { state: state.label }),
        selectable: editing,
      })),
    [
      activeIds,
      selectedIds,
      machine.states,
      machine.initialStateId,
      t,
      editing,
      problems,
    ],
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
      if (edge.from !== edge.to)
        for (const [a, b] of [
          [edge.from, edge.to],
          [edge.to, edge.from],
        ]) {
          const set = adjacent.get(a) ?? new Set<string>()
          set.add(b)
          adjacent.set(a, set)
        }
    }
    return [...groups].map(([key, group]) => {
      const { from, to } = group[0]
      const active = group.some((edge) => taken.has(edge.id))
      const problem =
        group.map((edge) => problems.transitions.get(edge.id)).find(Boolean) ??
        null
      return {
        id: key,
        source: from,
        target: to,
        type: "finit",
        label: [...new Set(group.map((edge) => edge.symbol ?? "ε"))].join(", "),
        zIndex: active ? 1 : 0,
        selectable: false,
        data: {
          curved: from !== to && groups.has(JSON.stringify([to, from])),
          active,
          initial: from === to && machine.initialStateId === from,
          neighbors: from === to ? [...(adjacent.get(from) ?? [])] : noItems,
          problem,
          editable: editing,
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          width: 16,
          height: 16,
          color: active
            ? "var(--accent)"
            : problem
              ? "var(--danger)"
              : "var(--secondary)",
        },
      }
    })
  }, [machine, traversed, problems, editing])
  const layout = useMemo(
    () =>
      JSON.stringify(
        editable
          ? [machine.id, derived.length > 0]
          : derived.map((node) => [node.id, node.position]),
      ),
    [derived, editable, machine.id],
  )

  function local(event: { clientX: number; clientY: number }): Position {
    const rect = container.current?.getBoundingClientRect()
    return rect
      ? { x: event.clientX - rect.left, y: event.clientY - rect.top }
      : { x: 0, y: 0 }
  }
  function toFlow(event: { clientX: number; clientY: number }): Position {
    const position = flow.screenToFlowPosition({
      x: event.clientX,
      y: event.clientY,
    })
    return { x: position.x - size / 2, y: position.y - size / 2 }
  }

  return (
    <div
      ref={container}
      aria-label={t("diagram")}
      className="finit-canvas relative h-full min-w-0 overflow-hidden bg-surface"
    >
      <ReactFlow<StateNode, GraphEdge>
        proOptions={{ hideAttribution: true }}
        nodes={nodes}
        edges={edges}
        onNodesChange={editable ? onNodesChange : undefined}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        nodesDraggable={editing}
        nodesConnectable={editing}
        elementsSelectable={editing}
        nodeDragThreshold={2}
        connectionRadius={32}
        panOnDrag={!preview}
        zoomOnPinch={!preview}
        zoomOnDoubleClick={false}
        zoomOnScroll={!preview}
        panOnScroll={false}
        preventScrolling={!preview}
        deleteKeyCode={null}
        selectionKeyCode={editing ? "Shift" : null}
        multiSelectionKeyCode={editing ? multiSelect : null}
        snapToGrid={snap}
        snapGrid={[20, 20]}
        edgesFocusable={false}
        nodesFocusable={editing}
        minZoom={fitOptions.minZoom}
        maxZoom={2}
        fitView
        fitViewOptions={preview ? previewFit : fitOptions}
        onSelectionChange={
          editable
            ? ({ nodes: picked }) => select(picked.map((node) => node.id))
            : undefined
        }
        onNodeDragStop={(_, node, dragged) => {
          if (!editing) return
          const moved = dragged.length ? dragged : [node]
          moveMany(new Map(moved.map((entry) => [entry.id, entry.position])))
        }}
        onNodeDoubleClick={(_, node) => editing && setEditing(node.id)}
        onConnectEnd={(event, state) => {
          if (!editing || !state.isValid || !state.fromNode || !state.toNode)
            return
          const point =
            "changedTouches" in event
              ? local(event.changedTouches[0])
              : local(event)
          setSymbolTarget({
            from: state.fromNode.id,
            to: state.toNode.id,
            point,
          })
        }}
        onEdgeClick={(event, edge) =>
          editing &&
          setSymbolTarget({
            from: edge.source,
            to: edge.target,
            point: local(event),
          })
        }
        onNodeContextMenu={(event, node) => {
          if (!editing) return
          event.preventDefault()
          if (!selected.includes(node.id)) select([node.id])
          setMenu({
            kind: "node",
            id: node.id,
            point: local(event),
            flow: node.position,
          })
        }}
        onEdgeContextMenu={(event, edge) => {
          if (!editing) return
          event.preventDefault()
          setMenu({
            kind: "edge",
            from: edge.source,
            to: edge.target,
            point: local(event),
            flow: { x: 0, y: 0 },
          })
        }}
        onPaneContextMenu={(event) => {
          if (!editing) return
          event.preventDefault()
          setMenu({ kind: "pane", point: local(event), flow: toFlow(event) })
        }}
        onDoubleClick={(event) => {
          if (
            editing &&
            (event.target as HTMLElement).classList.contains("react-flow__pane")
          )
            commands.addState(toFlow(event), true)
        }}
        ariaLabelConfig={{
          "controls.ariaLabel": t("diagram"),
          "controls.zoomIn.ariaLabel": t("zoomIn"),
          "controls.zoomOut.ariaLabel": t("zoomOut"),
          "controls.fitView.ariaLabel": t("fit"),
        }}
      >
        {!preview && grid && (
          <Background
            variant={BackgroundVariant.Dots}
            gap={20}
            size={1.25}
            color="var(--grid-dot)"
          />
        )}
        {editable && minimap && (
          <MiniMap
            pannable
            zoomable
            position="top-right"
            className="finit-minimap"
            style={{ width: 160, height: 104 }}
            nodeColor="var(--muted)"
            nodeStrokeColor="var(--foreground)"
            maskColor="color-mix(in oklch, var(--background) 70%, transparent)"
          />
        )}
        <FitDiagram
          preview={preview}
          layout={layout}
          animate={animate}
          register={editable}
        />
      </ReactFlow>
      {editable && <CanvasToolbar container={container} />}
      {editing && <CanvasMenu />}
      {editing && symbolTarget && (
        <SymbolEditor
          key={JSON.stringify(symbolTarget)}
          target={symbolTarget}
          onClose={() => setSymbolTarget(null)}
        />
      )}
    </div>
  )
}

export function Canvas(props: CanvasProps) {
  return (
    <ReactFlowProvider>
      <CanvasInner {...props} />
    </ReactFlowProvider>
  )
}
