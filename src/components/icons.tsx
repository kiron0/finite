import { cn } from "@/lib/utils"
import type { ReactNode, SVGProps } from "react"

export type IconProps = SVGProps<SVGSVGElement> & {
  size?: number | string
}

const tone = { fill: "currentColor", fillOpacity: 0.16, stroke: "none" }

function D({ d }: { d: string }) {
  return (
    <>
      <path d={d} {...tone} />
      <path d={d} />
    </>
  )
}

function S({ d }: { d: string }) {
  return <path d={d} />
}

function C({
  x,
  y,
  r,
  solid,
}: {
  x: number
  y: number
  r: number
  solid?: boolean
}) {
  return (
    <>
      {!solid && <circle cx={x} cy={y} r={r} {...tone} />}
      <circle cx={x} cy={y} r={r} />
    </>
  )
}

function R({
  x,
  y,
  w,
  h,
  r = 2,
}: {
  x: number
  y: number
  w: number
  h: number
  r?: number
}) {
  return (
    <>
      <rect x={x} y={y} width={w} height={h} rx={r} {...tone} />
      <rect x={x} y={y} width={w} height={h} rx={r} />
    </>
  )
}

function icon(name: string, body: ReactNode) {
  function Icon({ size, className, strokeWidth = 1.8, ...props }: IconProps) {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        width={size ?? 24}
        height={size ?? 24}
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
        data-icon={name}
        className={cn("shrink-0", className)}
        {...props}
      >
        {body}
      </svg>
    )
  }
  Icon.displayName = name
  return Icon
}

export const AlertTriangle = icon(
  "alert-triangle",
  <>
    <D d="M10.3 4.7a2 2 0 0 1 3.4 0l7 12.1a2 2 0 0 1-1.7 3H5a2 2 0 0 1-1.7-3z" />
    <S d="M12 9.6v3.8M12 16.6v.1" />
  </>,
)

export const AlignStartVertical = icon(
  "align-start-vertical",
  <>
    <S d="M4 3.5v17" />
    <R x={7.5} y={6} w={11} h={4} r={1.6} />
    <R x={7.5} y={14} w={7} h={4} r={1.6} />
  </>,
)

export const AlignCenterVertical = icon(
  "align-center-vertical",
  <>
    <S d="M12 3.5v2.5M12 10v4M12 18v2.5" />
    <R x={6} y={6} w={12} h={4} r={1.6} />
    <R x={8} y={14} w={8} h={4} r={1.6} />
  </>,
)

export const AlignEndVertical = icon(
  "align-end-vertical",
  <>
    <S d="M20 3.5v17" />
    <R x={5.5} y={6} w={11} h={4} r={1.6} />
    <R x={9.5} y={14} w={7} h={4} r={1.6} />
  </>,
)

export const AlignStartHorizontal = icon(
  "align-start-horizontal",
  <>
    <S d="M3.5 4h17" />
    <R x={6} y={7.5} w={4} h={11} r={1.6} />
    <R x={14} y={7.5} w={4} h={7} r={1.6} />
  </>,
)

export const AlignCenterHorizontal = icon(
  "align-center-horizontal",
  <>
    <S d="M3.5 12H6M10 12h4M18 12h2.5" />
    <R x={6} y={6} w={4} h={12} r={1.6} />
    <R x={14} y={8} w={4} h={8} r={1.6} />
  </>,
)

export const AlignEndHorizontal = icon(
  "align-end-horizontal",
  <>
    <S d="M3.5 20h17" />
    <R x={6} y={5.5} w={4} h={11} r={1.6} />
    <R x={14} y={9.5} w={4} h={7} r={1.6} />
  </>,
)

export const AlignHorizontalSpaceAround = icon(
  "align-horizontal-space-around",
  <>
    <S d="M4 4v16M20 4v16" />
    <R x={9.5} y={7} w={5} h={10} r={1.6} />
  </>,
)

export const AlignVerticalSpaceAround = icon(
  "align-vertical-space-around",
  <>
    <S d="M4 4h16M4 20h16" />
    <R x={7} y={9.5} w={10} h={5} r={1.6} />
  </>,
)

export const ArrowLeft = icon(
  "arrow-left",
  <S d="M19 12H5.5M10.5 6.5 5 12l5.5 5.5" />,
)

export const ArrowRight = icon(
  "arrow-right",
  <S d="M5 12h13.5M13.5 6.5 19 12l-5.5 5.5" />,
)

export const ArrowRightToLine = icon(
  "arrow-right-to-line",
  <S d="M3.5 12h11M10 7l5 5-5 5M20 5v14" />,
)

export const Check = icon("check", <S d="m5.2 12.6 4.3 4.2L18.8 7.4" />)

export const CheckCircle = icon(
  "check-circle",
  <>
    <C x={12} y={12} r={8.5} />
    <S d="m8.6 12.3 2.4 2.4 4.6-4.9" />
  </>,
)

export const ChevronDown = icon(
  "chevron-down",
  <S d="m6.5 9.5 5.5 5.5 5.5-5.5" />,
)

export const ChevronUp = icon("chevron-up", <S d="m6.5 14.5 5.5-5.5 5.5 5.5" />)

export const ChevronLeft = icon(
  "chevron-left",
  <S d="M14.5 6.5 9 12l5.5 5.5" />,
)

export const ChevronRight = icon(
  "chevron-right",
  <S d="m9.5 6.5 5.5 5.5-5.5 5.5" />,
)

export const Circle = icon("circle", <circle cx={12} cy={12} r={8} />)

export const CircleAlert = icon(
  "circle-alert",
  <>
    <C x={12} y={12} r={8.5} />
    <S d="M12 8.2v4.3M12 15.7v.1" />
  </>,
)

export const CircleDot = icon(
  "circle-dot",
  <>
    <C x={12} y={12} r={8.5} />
    <circle cx={12} cy={12} r={3} fill="currentColor" stroke="none" />
  </>,
)

export const ClipboardCopy = icon(
  "clipboard-copy",
  <>
    <D d="M8.5 5.5H7a3 3 0 0 0-3 3V18a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V8.5a3 3 0 0 0-3-3h-1.5" />
    <rect x={8.5} y={3} width={7} height={4.5} rx={1.6} />
    <S d="M9 14h5.5M12.5 11.5 15 14l-2.5 2.5" />
  </>,
)

export const ClipboardPaste = icon(
  "clipboard-paste",
  <>
    <D d="M8.5 5.5H7a3 3 0 0 0-3 3V18a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V8.5a3 3 0 0 0-3-3h-1.5" />
    <rect x={8.5} y={3} width={7} height={4.5} rx={1.6} />
    <S d="M8.5 12.5h7M8.5 16h4.5" />
  </>,
)

export const Command = icon(
  "command",
  <>
    <rect x={9} y={9} width={6} height={6} {...tone} />
    <S d="M9 9V6.8A2.3 2.3 0 1 0 6.8 9H17.2A2.3 2.3 0 1 0 15 6.8v10.4a2.3 2.3 0 1 0 2.2-2.2H6.8A2.3 2.3 0 1 0 9 17.2z" />
  </>,
)

export const Copy = icon(
  "copy",
  <>
    <D d="M11.5 8.5h6a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3h-6a3 3 0 0 1-3-3v-6a3 3 0 0 1 3-3z" />
    <S d="M15.5 8.5V7a3 3 0 0 0-3-3H7a3 3 0 0 0-3 3v5.5a3 3 0 0 0 3 3h1.5" />
  </>,
)

export const Crosshair = icon(
  "crosshair",
  <>
    <C x={12} y={12} r={7.5} />
    <S d="M12 2.5v4.5M12 17v4.5M2.5 12H7M17 12h4.5" />
  </>,
)

export const Download = icon(
  "download",
  <>
    <S d="M12 4v10.5M7.5 10 12 14.5l4.5-4.5" />
    <S d="M4.5 15.5V17a3 3 0 0 0 3 3h9a3 3 0 0 0 3-3v-1.5" />
  </>,
)

export const Upload = icon(
  "upload",
  <>
    <S d="M12 14.5V4M7.5 8.5 12 4l4.5 4.5" />
    <S d="M4.5 15.5V17a3 3 0 0 0 3 3h9a3 3 0 0 0 3-3v-1.5" />
  </>,
)

export const Expand = icon(
  "expand",
  <S d="M14 4h6v6M10 20H4v-6M20 4l-6.5 6.5M4 20l6.5-6.5" />,
)

export const Shrink = icon(
  "shrink",
  <S d="M14 4.5V10h5.5M10 19.5V14H4.5M14 10l6-6M10 14l-6 6" />,
)

export const FolderOpen = icon(
  "folder-open",
  <>
    <D d="M4 7.5A2.5 2.5 0 0 1 6.5 5h3.1a2 2 0 0 1 1.4.6l1.4 1.4h5.1A2.5 2.5 0 0 1 20 9.5V17a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17z" />
    <S d="M4 11h16" />
  </>,
)

export const GraduationCap = icon(
  "graduation-cap",
  <>
    <D d="M12 4.5 21.5 9 12 13.5 2.5 9z" />
    <S d="M6.5 11.2v4.3c0 1.7 2.5 3 5.5 3s5.5-1.3 5.5-3v-4.3M21.5 9v5" />
  </>,
)

export const Keyboard = icon(
  "keyboard",
  <>
    <R x={3} y={6} w={18} h={12} r={3} />
    <S d="M7 10h.5M11 10h2M16.5 10h.5M8 14h8" />
  </>,
)

export const LayoutGrid = icon(
  "layout-grid",
  <>
    <R x={4} y={4} w={6.5} h={6.5} />
    <R x={13.5} y={4} w={6.5} h={6.5} />
    <R x={4} y={13.5} w={6.5} h={6.5} />
    <R x={13.5} y={13.5} w={6.5} h={6.5} />
  </>,
)

export const LinkIcon = icon(
  "link",
  <S d="M10 7.5H8a4.5 4.5 0 0 0 0 9h2M14 7.5h2a4.5 4.5 0 0 1 0 9h-2M8.5 12h7" />,
)

export const Loader = icon(
  "loader",
  <>
    <circle cx={12} cy={12} r={8} {...tone} />
    <S d="M20 12a8 8 0 1 1-8-8" />
  </>,
)

export const Lock = icon(
  "lock",
  <>
    <R x={5} y={10.5} w={14} h={10} r={3} />
    <S d="M8 10.5V8a4 4 0 0 1 8 0v2.5M12 14.5v2" />
  </>,
)

export const LockOpen = icon(
  "lock-open",
  <>
    <R x={5} y={10.5} w={14} h={10} r={3} />
    <S d="M8 10.5V8a4 4 0 0 1 7.7-1.5M12 14.5v2" />
  </>,
)

export const Menu = icon("menu", <S d="M4 7h16M4 12h16M4 17h10" />)

export const Moon = icon(
  "moon",
  <>
    <D d="M19.6 14.6A7.6 7.6 0 0 1 9.4 4.4a7.9 7.9 0 1 0 10.2 10.2z" />
    <S d="M16.5 3.6v2.8M15.1 5h2.8" />
  </>,
)

export const Sun = icon(
  "sun",
  <>
    <C x={12} y={12} r={4.2} />
    <S d="M12 3v1.6M12 19.4V21M3 12h1.6M19.4 12H21M5.6 5.6l1.1 1.1M17.3 17.3l1.1 1.1M5.6 18.4l1.1-1.1M17.3 6.7l1.1-1.1" />
  </>,
)

export const PanelLeft = icon(
  "panel-left",
  <>
    <path d="M9.5 4.5h-3a3 3 0 0 0-3 3v9a3 3 0 0 0 3 3h3z" {...tone} />
    <rect x={3.5} y={4.5} width={17} height={15} rx={3} />
    <S d="M9.5 4.5v15" />
  </>,
)

export const PanelRight = icon(
  "panel-right",
  <>
    <path d="M14.5 4.5h3a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-3z" {...tone} />
    <rect x={3.5} y={4.5} width={17} height={15} rx={3} />
    <S d="M14.5 4.5v15" />
  </>,
)

export const Pause = icon(
  "pause",
  <>
    <R x={6.5} y={5} w={3.6} h={14} r={1.4} />
    <R x={13.9} y={5} w={3.6} h={14} r={1.4} />
  </>,
)

export const Pencil = icon(
  "pencil",
  <>
    <D d="M15.4 4.6a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4z" />
    <S d="M13.5 6.5l3 3" />
  </>,
)

export const Play = icon(
  "play",
  <D d="M7.5 5.8a1 1 0 0 1 1.5-.9l9.6 6.2a1 1 0 0 1 0 1.8L9 19.1a1 1 0 0 1-1.5-.9z" />,
)

export const Plus = icon("plus", <S d="M12 5v14M5 12h14" />)

export const Minus = icon("minus", <S d="M5 12h14" />)

export const Redo = icon(
  "redo",
  <S d="M15 5l4 4-4 4M19 9H9.5a5 5 0 0 0 0 10H12" />,
)

export const Undo = icon(
  "undo",
  <S d="M9 5 5 9l4 4M5 9h9.5a5 5 0 0 1 0 10H12" />,
)

export const RotateCcw = icon(
  "rotate-ccw",
  <>
    <circle cx={12} cy={12} r={7.5} {...tone} />
    <S d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3L4.5 9" />
    <S d="M4.5 4.5V9H9" />
  </>,
)

export const Search = icon(
  "search",
  <>
    <C x={11} y={11} r={6.5} />
    <S d="m16 16 4 4" />
  </>,
)

export const Sliders = icon(
  "sliders",
  <>
    <S d="M4 7h9M17 7h3M4 17h3M11 17h9" />
    <C x={15} y={7} r={2} />
    <C x={9} y={17} r={2} />
  </>,
)

export const SkipForward = icon(
  "skip-forward",
  <>
    <D d="M5.5 6.3a1 1 0 0 1 1.6-.8l8 5.7a1 1 0 0 1 0 1.6l-8 5.7a1 1 0 0 1-1.6-.8z" />
    <S d="M18.5 5.5v13" />
  </>,
)

export const Spline = icon(
  "spline",
  <>
    <C x={5.5} y={18.5} r={2.2} />
    <C x={18.5} y={5.5} r={2.2} />
    <S d="M7.7 18.2c6.6-.9 2-11.4 8.6-12.4" />
  </>,
)

export const Square = icon(
  "square",
  <R x={5.5} y={5.5} w={13} h={13} r={2.8} />,
)

export const Star = icon(
  "star",
  <>
    <path
      d="M12 3.8l2.5 5.1 5.6.8-4 3.9.9 5.6-5-2.6-5 2.6.9-5.6-4-3.9 5.6-.8z"
      {...tone}
    />
    <path d="M12 3.8l2.5 5.1 5.6.8-4 3.9.9 5.6-5-2.6-5 2.6.9-5.6-4-3.9 5.6-.8z" />
  </>,
)

export const Trash = icon(
  "trash",
  <>
    <D d="M6 7h12l-.8 11.2a2 2 0 0 1-2 1.8H8.8a2 2 0 0 1-2-1.8z" />
    <S d="M4 7h16M9.5 4h5M10 11v5M14 11v5" />
  </>,
)

export const X = icon("x", <S d="M6.8 6.8l10.4 10.4M17.2 6.8 6.8 17.2" />)
