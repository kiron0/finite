"use client"

import { Crosshair, Minus, Plus } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { diagramLayout } from "@/lib/automata/layout/diagram"
import { cn } from "@/lib/utils"
import { useEditorStore } from "@/stores/editor-store"
import { usePreferences } from "@/stores/preferences-store"
import type { Automaton } from "@/types/automata"
import { useTranslations } from "next-intl"
import { useId, useMemo, useRef, useState } from "react"
import { CanvasToolbar } from "./canvas-toolbar"
import { CanvasMenu } from "./context-menu"
import { Minimap } from "./minimap"
import { StateShape } from "./state-node"
import { SymbolEditor } from "./symbol-editor"
import { TransitionShape } from "./transition-edge"
import { useGestures } from "./use-gestures"
import { useViewport } from "./use-viewport"
import { boundsOf, gridSize } from "./viewport"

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
  embedded?: boolean
  animate?: boolean
  editable?: boolean
  hasPathControls?: boolean
  problems?: CanvasProblems
}

const noItems: string[] = []
const noProblems: CanvasProblems = {
  states: new Map(),
  transitions: new Map(),
  muted: new Set(),
}
export function Canvas({
  machine,
  active = noItems,
  traversed = noItems,
  preview = false,
  embedded = false,
  animate = false,
  editable = false,
  hasPathControls = false,
  problems = noProblems,
}: CanvasProps) {
  const t = useTranslations("simulator")
  const container = useRef<HTMLDivElement>(null)
  const marker = useId()
  const [exploring, setExploring] = useState(false)
  const exitedOnTouch = useRef(false)
  const interactive = !preview && (!embedded || exploring)
  const selected = useEditorStore((state) => state.selected)
  const locked = useEditorStore((state) => state.locked)
  const symbolTarget = useEditorStore((state) => state.symbolTarget)
  const setSymbolTarget = useEditorStore((state) => state.setSymbolTarget)
  const grid = usePreferences((state) => state.grid)
  const snap = usePreferences((state) => state.snap)
  const minimap = usePreferences((state) => state.minimap)
  const editing = editable && !locked
  const activeIds = useMemo(() => new Set(active), [active])
  const selectedIds = useMemo(
    () => new Set(editable ? selected : noItems),
    [editable, selected],
  )
  const model = useMemo(() => diagramLayout(machine), [machine])
  const bounds = useMemo(
    () => boundsOf(model, machine.initialStateId),
    [model, machine.initialStateId],
  )
  // A drag must not reframe the editor. Playback and previews follow their graph.
  const layout = editable
    ? JSON.stringify([machine.id, !!machine.states.length])
    : JSON.stringify(bounds)
  const { pane, view, size, zoom, setView, fit } = useViewport(bounds, layout, {
    preview,
    editable,
    interactive,
    hasToolbar: editable || hasPathControls,
  })
  const { overlay, handlers } = useGestures(
    machine,
    view,
    setView,
    editing,
    snap,
  )
  const diagram = overlay.positions
    ? diagramLayout(machine, overlay.positions)
    : model
  const taken = new Set(traversed)
  const gridStep = gridSize * view.zoom
  const edges = diagram.edges
    .map((edge) => ({
      edge,
      active: edge.transitions.some((item) => taken.has(item.id)),
      problem: edge.transitions
        .map((item) => problems.transitions.get(item.id))
        .find(Boolean),
    }))
    .sort((a, b) => Number(a.active) - Number(b.active))
  return (
    <div
      ref={container}
      role="group"
      aria-label={t("diagram")}
      className="finite-canvas relative h-full min-w-0 overflow-hidden bg-surface"
    >
      <div
        ref={pane}
        data-canvas-pane
        className={cn(
          "absolute inset-0 overflow-hidden select-none",
          interactive && "touch-none active:cursor-grabbing",
          embedded && exploring && "cursor-grab",
        )}
        {...(interactive ? handlers : {})}
        style={
          !preview && grid && gridStep >= 5
            ? {
                backgroundImage:
                  "radial-gradient(circle,var(--grid-dot) 1px,transparent 1.25px)",
                backgroundSize: `${gridStep}px ${gridStep}px`,
                backgroundPosition: `${view.x - gridStep / 2}px ${view.y - gridStep / 2}px`,
              }
            : undefined
        }
      >
        <div
          className={cn(
            "absolute top-0 left-0 origin-top-left",
            animate &&
              "motion-safe:transition-transform motion-safe:duration-200",
          )}
          style={{
            visibility: size.width && size.height ? "visible" : "hidden",
            transform: `translate(${view.x}px,${view.y}px) scale(${view.zoom})`,
          }}
        >
          <svg
            width="1"
            height="1"
            className="absolute overflow-visible"
            aria-hidden="true"
          >
            <defs>
              {["secondary", "accent", "danger"].map((tone) => (
                <marker
                  key={tone}
                  id={marker + "-" + tone}
                  orient="auto"
                  markerUnits="userSpaceOnUse"
                  markerWidth="10"
                  markerHeight="10"
                  refX="10"
                  refY="5"
                >
                  <path d="M0 0 L10 5 L0 10 Z" fill={"var(--" + tone + ")"} />
                </marker>
              ))}
            </defs>
            {edges.map((item) => (
              <TransitionShape
                key={item.edge.key}
                {...item}
                editable={editing}
                marker={marker}
              />
            ))}
            {overlay.line && (
              <line
                x1={overlay.line.from.x}
                y1={overlay.line.from.y}
                x2={overlay.line.to.x}
                y2={overlay.line.to.y}
                stroke="var(--accent)"
                strokeWidth="1.75"
                strokeDasharray="5 4"
                pointerEvents="none"
              />
            )}
          </svg>
          {machine.states.map((state) => (
            <StateShape
              key={state.id}
              id={state.id}
              center={diagram.centers.get(state.id)!}
              target={overlay.line?.target === state.id}
              selected={selectedIds.has(state.id)}
              data={{
                label: state.label,
                initial: machine.initialStateId === state.id,
                accepting: state.isAccepting,
                active: activeIds.has(state.id),
                aria: t("stateOnCanvas", { state: state.label }),
                editable: editing,
                problem: problems.states.get(state.id) ?? null,
                muted: problems.muted.has(state.id),
              }}
            />
          ))}
          {overlay.box && (
            <div
              className="pointer-events-none absolute border border-dashed border-accent bg-accent/10"
              style={{
                left: overlay.box.x,
                top: overlay.box.y,
                width: overlay.box.width,
                height: overlay.box.height,
              }}
            />
          )}
        </div>
      </div>
      {!preview && (
        <div className="absolute bottom-3 left-3 flex divide-x rounded-lg border bg-surface">
          {(
            [
              ["zoomIn", Plus, 1.2],
              ["zoomOut", Minus, 1 / 1.2],
            ] as const
          ).map(([key, Icon, factor]) => (
            <Button
              key={key}
              type="button"
              variant="ghost"
              size="icon"
              title={t(key)}
              aria-label={t(key)}
              className="max-sm:size-10"
              onClick={() => zoom(factor)}
            >
              <Icon />
            </Button>
          ))}
          {embedded && (
            <>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                title={t("fit")}
                aria-label={t("fit")}
                className="max-sm:size-10"
                onClick={() => {
                  fit()
                  setExploring(false)
                }}
              >
                <Crosshair />
              </Button>
              <Button
                type="button"
                variant={exploring ? "default" : "ghost"}
                size="sm"
                className="h-9 px-2 text-xs max-sm:h-10"
                onPointerDown={() => {
                  exitedOnTouch.current = false
                }}
                onPointerUp={(event) => {
                  if (
                    !exploring ||
                    event.pointerType !== "touch" ||
                    !event.isPrimary
                  )
                    return
                  const released = document.elementFromPoint(
                    event.clientX,
                    event.clientY,
                  )
                  if (!event.currentTarget.contains(released)) return
                  exitedOnTouch.current = true
                  setExploring(false)
                }}
                onClick={(event) => {
                  if (event.detail > 0 && exitedOnTouch.current) return
                  setExploring(!exploring)
                }}
              >
                {t(exploring ? "doneExploring" : "panZoom")}
              </Button>
            </>
          )}
        </div>
      )}
      {editable && minimap && (
        <Minimap
          diagram={diagram}
          bounds={bounds}
          screen={size}
          view={view}
          setView={setView}
        />
      )}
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
