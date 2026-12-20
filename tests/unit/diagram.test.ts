import { layeredLayout, withLayout } from "@/lib/automata/layout"
import { diagramLayout } from "@/lib/automata/layout/diagram"
import {
  edgePath,
  loopAngle,
  loopPath,
  shortLabel,
  stateRadius,
} from "@/lib/automata/layout/geometry"
import { expect, test } from "vitest"
import { build, endsInOne } from "../fixtures/machines"

const origin = { x: 0, y: 0 }
const directions = Array.from({ length: 8 }, (_, i) => i * 45)
function point(degrees: number, distance = 160) {
  const angle = (degrees * Math.PI) / 180
  return { x: distance * Math.cos(angle), y: distance * Math.sin(angle) }
}

test.each(directions)(
  "edges and loops at %i degrees terminate on the target circle",
  (degrees) => {
    const target = point(degrees)
    const loop = loopPath(target, (degrees * Math.PI) / 180, 50)
    expect(loop.path).toContain(" C ")
    expect(
      Math.hypot(loop.label.x - target.x, loop.label.y - target.y),
    ).toBeGreaterThan(stateRadius)
    for (const path of [
      edgePath(origin, target, false, 30)!,
      edgePath(origin, target, true, 30)!,
      loop,
    ]) {
      expect(
        Math.hypot(path.end.x - target.x, path.end.y - target.y),
      ).toBeCloseTo(stateRadius)
      expect(Number.isFinite(path.tangent)).toBe(true)
      expect(path.path).not.toMatch(/NaN|Infinity|\.\d{4}/)
    }
  },
)

test.each(directions)("crowded loops prefer the gap at %i degrees", (angle) => {
  const neighbors = directions.filter((d) => d !== angle).map((d) => point(d))
  const chosen = loopAngle(origin, neighbors, false)
  expect(Math.cos(chosen - (angle * Math.PI) / 180)).toBeCloseTo(1)
})

test("ignores coincident neighbors and leaves the initial arrow clear", () => {
  expect(loopAngle(origin, [origin], false)).toBeCloseTo(-Math.PI / 2)
  const neighbors = [90, 270, 0].map((d) => point(d))
  expect(loopAngle(origin, neighbors, false)).toBeCloseTo(Math.PI)
  expect(loopAngle(origin, neighbors, true)).not.toBeCloseTo(Math.PI)
})

test("very short connections are omitted up to the minimum clearance", () => {
  for (const length of [0, 1, 2 * stateRadius, 2 * stateRadius + 3.99])
    expect(edgePath(origin, { x: length, y: 0 }, true, 1)).toBeNull()
  expect(
    edgePath(origin, { x: 2 * stateRadius + 4, y: 0 }, false, 1),
  ).not.toBeNull()
})

test("reverse edges bend to opposite sides, while straight labels stay above the line", () => {
  const end = { x: 150, y: 0 }
  expect(edgePath(origin, end, true, 10)!.label.y).toBeGreaterThan(0)
  expect(edgePath(end, origin, true, 10)!.label.y).toBeLessThan(0)
  expect(edgePath(origin, end, false, 10)!.label).toEqual(
    edgePath(end, origin, false, 10)!.label,
  )
  expect(edgePath(origin, end, false, 10)!.label.y).toBeLessThan(0)
})

test("preview positions hide overlapping connections without mutating the saved model", () => {
  const saved = structuredClone(endsInOne)
  const preview = diagramLayout(saved, new Map([["q1", origin]]))
  expect(preview.centers.get("q0")).toEqual(preview.centers.get("q1"))
  expect(preview.edges.map((edge) => edge.from === edge.to)).toEqual([
    true,
    true,
  ])
  expect(saved).toEqual(endsInOne)
  expect(diagramLayout(saved).edges).toHaveLength(4)
})

test("groups parallel edges, shows epsilon once and skips both kinds of dangling endpoint", () => {
  const machine = build(
    "epsilon-nfa",
    ["long-token"],
    [],
    [
      ["q0", null, "q1"],
      ["q0", "long-token", "q1"],
      ["q0", null, "q1"],
      ["q1", null, "gone"],
      ["gone", null, "q0"],
    ],
    ["q0", "q1"],
  )
  expect(diagramLayout(machine).edges).toMatchObject([
    {
      label: "ε, long-token",
      shown: "ε, long-t…",
      transitions: [{ id: "t0" }, { id: "t1" }, { id: "t2" }],
    },
  ])
  expect(shortLabel("0123456789")).toBe("0123456789")
})

test("layers honor start priority, shortest distance, cycles and disconnected components", () => {
  const machine = build(
    "nfa",
    ["x"],
    [],
    [
      ["a", "x", "a"],
      ["a", "x", "b"],
      ["a", "x", "c"],
      ["b", "x", "c"],
      ["b", "x", "a"],
      ["c", "x", "d"],
    ],
    ["z", "a", "b", "c", "d"],
    "a",
  )
  const positions = layeredLayout(machine, { x: 100, y: 60 })
  expect(Object.fromEntries(positions)).toEqual({
    a: origin,
    b: { x: 100, y: -30 },
    c: { x: 100, y: 30 },
    d: { x: 200, y: 0 },
    z: { x: 300, y: 0 },
  })
  expect(
    withLayout({ ...machine, initialStateId: null }).states[0].position,
  ).toEqual(origin)
})
