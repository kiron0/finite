import { stateRadius, type Point } from "@/lib/automata/layout/geometry"
import { useEditorStore } from "@/stores/editor-store"
import { useMachineStore } from "@/stores/machine-store"
import type { Automaton } from "@/types/automata"
import {
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from "react"
import { useCommands } from "../commands"
import {
  gridSize,
  local,
  midpoint,
  snapPoint,
  world,
  zoomAt,
  type Bounds,
  type Viewport,
} from "./viewport"

type Drag =
  | { kind: "pan"; start: Point; view: Viewport }
  | { kind: "move"; start: Point; anchor: Point; states: Automaton["states"] }
  | { kind: "connect"; from: string; start: Point }
  | { kind: "select"; start: Point; selected: string[] }
  | { kind: "pinch"; center: Point; distance: number; view: Viewport }

type Overlay = {
  positions?: Map<string, Point>
  line?: { from: Point; to: Point; target?: string }
  box?: Bounds
}

function distance(a: Point, b: Point) {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

function hit(target: EventTarget) {
  const el = target as Element
  const node = el.closest<HTMLElement>("[data-state-id]")
  const edge = el.closest<SVGGElement>("[data-from]")
  return {
    id: node?.dataset.stateId,
    edge: edge?.dataset,
    connector: el.closest("[data-connector]"),
    input: el.closest("input"),
  }
}

export function useGestures(
  machine: Automaton,
  view: Viewport,
  setView: (view: Viewport) => void,
  editing: boolean,
  snap: boolean,
) {
  const commands = useCommands()
  const pointers = useRef(new Map<number, Point>())
  const drag = useRef<Drag | null>(null)
  const [overlay, setOverlay] = useState<Overlay>({})
  const editor = useEditorStore.getState
  const moveMany = useMachineStore((state) => state.moveMany)

  function at(point: Point) {
    const pos = world(point, view)
    return snapPoint({ x: pos.x - stateRadius, y: pos.y - stateRadius }, snap)
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || hit(event.target).input) return
    const point = local(event, event.currentTarget)
    pointers.current.set(event.pointerId, point)
    const { id, edge, connector } = hit(event.target)
    const { select, selected } = editor()
    const multiple = event.shiftKey || event.metaKey || event.ctrlKey
    const state = editing && machine.states.find((s) => s.id === id)
    // Capture on the original element so clicks and double-clicks still reach it.
    ;(event.target as Element).setPointerCapture(event.pointerId)
    if (pointers.current.size >= 2) {
      const [a, b] = pointers.current.values()
      drag.current = {
        kind: "pinch",
        center: midpoint(a, b),
        distance: Math.max(1, distance(a, b)),
        view,
      }
      setOverlay({})
    } else if (state && connector) {
      drag.current = {
        kind: "connect",
        from: state.id,
        start: {
          x: state.position.x + 2 * stateRadius,
          y: state.position.y + stateRadius,
        },
      }
    } else if (state) {
      const chosen = selected.includes(state.id)
      if (multiple && chosen) {
        select(selected.filter((item) => item !== state.id))
        return
      }
      const ids = chosen
        ? selected
        : multiple
          ? [...selected, state.id]
          : [state.id]
      select(ids)
      drag.current = {
        kind: "move",
        start: point,
        anchor: state.position,
        states: machine.states.filter((s) => ids.includes(s.id)),
      }
    } else if (editing && edge) {
      return
    } else if (editing && event.shiftKey) {
      drag.current = { kind: "select", start: point, selected }
    } else {
      if (editing && !multiple) select([])
      drag.current = { kind: "pan", start: point, view }
    }
  }

  function update(event: PointerEvent<HTMLDivElement>, finish: boolean) {
    const action = drag.current
    if (!action || !pointers.current.has(event.pointerId)) return
    const point = local(event, event.currentTarget)
    pointers.current.set(event.pointerId, point)
    if (action.kind === "pinch") {
      const [a, b] = pointers.current.values()
      if (b)
        setView(
          zoomAt(
            action.view,
            midpoint(a, b),
            distance(a, b) / action.distance,
            action.center,
          ),
        )
      return
    }
    if (action.kind === "pan") {
      setView({
        ...action.view,
        x: action.view.x + point.x - action.start.x,
        y: action.view.y + point.y - action.start.y,
      })
      return
    }
    if (!editing) return
    const cursor = world(point, view)
    if (action.kind === "connect") {
      const target = machine.states.find(
        (state) =>
          distance(state.position, {
            x: cursor.x - stateRadius,
            y: cursor.y - stateRadius,
          }) <=
          stateRadius + 6,
      )
      if (finish) {
        if (target)
          editor().setSymbolTarget({ from: action.from, to: target.id, point })
      } else
        setOverlay({
          line: { from: action.start, to: cursor, target: target?.id },
        })
    } else if (action.kind === "move") {
      if (distance(action.start, point) < 2) {
        setOverlay({})
        return
      }
      const { anchor } = action
      const next = snapPoint(
        {
          x: anchor.x + (point.x - action.start.x) / view.zoom,
          y: anchor.y + (point.y - action.start.y) / view.zoom,
        },
        snap,
      )
      const positions = new Map(
        action.states.map(({ id, position }) => [
          id,
          {
            x: position.x + (next.x - anchor.x),
            y: position.y + (next.y - anchor.y),
          },
        ]),
      )
      if (finish) moveMany(positions)
      else setOverlay({ positions })
    } else {
      const start = world(action.start, view)
      const x = Math.min(start.x, cursor.x),
        y = Math.min(start.y, cursor.y)
      const width = Math.abs(start.x - cursor.x),
        height = Math.abs(start.y - cursor.y)
      const selected = new Set(action.selected)
      for (const state of machine.states) {
        const cx = state.position.x + stateRadius,
          cy = state.position.y + stateRadius
        if (cx >= x && cx <= x + width && cy >= y && cy <= y + height)
          selected.add(state.id)
      }
      editor().select([...selected])
      setOverlay({ box: { x, y, width, height } })
    }
  }

  function finish(event: PointerEvent<HTMLDivElement>) {
    if (!pointers.current.has(event.pointerId)) return
    if (event.type === "pointerup") update(event, true)
    pointers.current.delete(event.pointerId)
    drag.current = null
    setOverlay({})
  }

  function onDoubleClick(event: MouseEvent<HTMLDivElement>) {
    if (!editing) return
    const { id, edge, input, connector } = hit(event.target)
    if (input || edge || connector) return
    if (id) editor().setEditing(id)
    else commands.addState(at(local(event, event.currentTarget)), true)
  }

  function onContextMenu(event: MouseEvent<HTMLDivElement>) {
    if (!editing) return
    const { id, edge, input } = hit(event.target)
    if (input) return
    event.preventDefault()
    const point = local(event, event.currentTarget)
    const flow = at(point)
    const { select, selected, setMenu } = editor()
    if (id) {
      if (!selected.includes(id)) select([id])
      setMenu({ kind: "node", id, point, flow })
    } else if (edge)
      setMenu({ kind: "edge", from: edge.from, to: edge.to, point, flow })
    else setMenu({ kind: "pane", point, flow })
  }

  function onClick(event: MouseEvent<HTMLDivElement>) {
    if (!editing) return
    const { edge } = hit(event.target)
    if (edge?.from && edge.to)
      editor().setSymbolTarget({
        from: edge.from,
        to: edge.to,
        point: local(event, event.currentTarget),
      })
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const { id, input } = hit(event.target)
    if (!editing || !id || input) return
    const { select, selected } = editor()
    if (event.key === " " || event.key === "Enter") {
      event.stopPropagation()
      event.preventDefault()
      if (event.key === "Enter") editor().setEditing(id)
      else
        select(
          selected.includes(id)
            ? selected.filter((item) => item !== id)
            : [...selected, id],
        )
      return
    }
    const delta: Record<string, Point> = {
      ArrowLeft: { x: -1, y: 0 },
      ArrowRight: { x: 1, y: 0 },
      ArrowUp: { x: 0, y: -1 },
      ArrowDown: { x: 0, y: 1 },
    }
    if (!Object.hasOwn(delta, event.key)) return
    event.preventDefault()
    event.stopPropagation()
    const { x, y } = delta[event.key]
    const amount = snap ? gridSize : event.shiftKey ? 10 : 1
    const ids = selected.includes(id) ? selected : [id]
    select(ids)
    moveMany(
      new Map(
        machine.states
          .filter((state) => ids.includes(state.id))
          .map(({ id, position }) => [
            id,
            snapPoint(
              { x: position.x + x * amount, y: position.y + y * amount },
              snap,
            ),
          ]),
      ),
    )
  }

  return {
    overlay,
    handlers: {
      onPointerDown,
      onPointerMove: (e: PointerEvent<HTMLDivElement>) => update(e, false),
      onPointerUp: finish,
      onPointerCancel: finish,
      onLostPointerCapture: finish,
      onDoubleClick,
      onContextMenu,
      onClick,
      onKeyDown,
    },
  }
}
