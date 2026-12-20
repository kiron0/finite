export type Point = { x: number; y: number }

export const stateRadius = 28
export const labelGlyph = 9.6

const loopDirections = [-90, -45, -135, 0, 180, 45, 135, 90].map(
  (degrees) => (degrees * Math.PI) / 180,
)

// Trigonometric results can differ in the last digit between Node and browsers.
// Serialize SVG coordinates consistently during server rendering and hydration.
function svgPoint({ x, y }: Point) {
  return `${Number(x.toFixed(3))},${Number(y.toFixed(3))}`
}

function gap(a: number, b: number) {
  const difference = Math.abs(a - b) % (2 * Math.PI)
  return difference > Math.PI ? 2 * Math.PI - difference : difference
}

function toward(from: Point, to: Point, distance: number): Point {
  const length = Math.hypot(to.x - from.x, to.y - from.y) || 1
  return {
    x: from.x + ((to.x - from.x) / length) * distance,
    y: from.y + ((to.y - from.y) / length) * distance,
  }
}

export function loopAngle(center: Point, others: Point[], initial: boolean) {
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

export function loopPath(center: Point, angle: number, labelWidth: number) {
  const radius = stateRadius
  const unit = (offset: number, distance: number) => ({
    x: center.x + Math.cos(angle + offset) * distance,
    y: center.y + Math.sin(angle + offset) * distance,
  })
  const from = unit(-0.5, radius)
  const to = unit(0.5, radius)
  const first = unit(-0.75, radius * 2.7)
  const second = unit(0.75, radius * 2.7)
  const reach =
    radius * 1.7 +
    12 +
    Math.abs(Math.cos(angle)) * (labelWidth / 2) +
    Math.abs(Math.sin(angle)) * 2
  return {
    path: `M ${svgPoint(from)} C ${svgPoint(first)} ${svgPoint(second)} ${svgPoint(to)}`,
    label: {
      x: center.x + Math.cos(angle) * reach,
      y: center.y + Math.sin(angle) * reach,
    },
    end: to,
    tangent: Math.atan2(to.y - second.y, to.x - second.x),
  }
}

export function edgePath(
  start: Point,
  end: Point,
  curved: boolean,
  labelWidth: number,
) {
  const radius = stateRadius
  const dx = end.x - start.x
  const dy = end.y - start.y
  const length = Math.hypot(dx, dy)
  if (length < radius * 2 + 4) return null
  let nx = -dy / length
  let ny = dx / length
  const bend = curved ? Math.min(46, length * 0.3) : 0
  const control = {
    x: (start.x + end.x) / 2 + nx * bend,
    y: (start.y + end.y) / 2 + ny * bend,
  }
  const from = toward(start, control, radius)
  const to = toward(end, control, radius)
  if (!curved && ny > 0) {
    nx = -nx
    ny = -ny
  }
  const offset = 11 + Math.abs(nx) * (labelWidth / 2)
  return {
    path: `M ${svgPoint(from)} Q ${svgPoint(control)} ${svgPoint(to)}`,
    label: {
      x: 0.25 * from.x + 0.5 * control.x + 0.25 * to.x + nx * offset,
      y: 0.25 * from.y + 0.5 * control.y + 0.25 * to.y + ny * offset,
    },
    end: to,
    tangent: Math.atan2(to.y - control.y, to.x - control.x),
  }
}

const graphemes = new Intl.Segmenter(undefined, { granularity: "grapheme" })

export function shortLabel(text: string) {
  if (text.length <= 10) return text
  let count = 0
  let end = 0
  for (const { index } of graphemes.segment(text)) {
    if (++count === 10) end = index
    if (count > 10) return text.slice(0, end) + "…"
  }
  return text
}
