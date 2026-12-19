"use client"

import {
  AlignCenterHorizontal,
  AlignCenterVertical,
  AlignEndHorizontal,
  AlignEndVertical,
  AlignHorizontalSpaceAround,
  AlignStartHorizontal,
  AlignStartVertical,
  AlignVerticalSpaceAround,
  Download,
  Expand,
  LayoutGrid,
  Lock,
  LockOpen,
  Plus,
  RotateCcw,
  Shrink,
  Sliders,
} from "@/components/icons"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useEditorStore } from "@/stores/editor-store"
import { usePreferences } from "@/stores/preferences-store"
import { useTranslations } from "next-intl"
import { useEffect, useState, type RefObject } from "react"
import { useCommands } from "../commands"

function Divider() {
  return <span aria-hidden="true" className="mx-0.5 h-5 w-px bg-border" />
}

export function CanvasToolbar({
  container,
}: {
  container: RefObject<HTMLDivElement | null>
}) {
  const t = useTranslations("canvas")
  const commands = useCommands()
  const selected = useEditorStore((state) => state.selected)
  const locked = useEditorStore((state) => state.locked)
  const setLocked = useEditorStore((state) => state.setLocked)
  const grid = usePreferences((state) => state.grid)
  const snap = usePreferences((state) => state.snap)
  const minimap = usePreferences((state) => state.minimap)
  const setGrid = usePreferences((state) => state.setGrid)
  const setSnap = usePreferences((state) => state.setSnap)
  const setMinimap = usePreferences((state) => state.setMinimap)
  const [fullscreen, setFullscreen] = useState(false)
  useEffect(() => {
    const update = () =>
      setFullscreen(document.fullscreenElement === container.current)
    document.addEventListener("fullscreenchange", update)
    return () => document.removeEventListener("fullscreenchange", update)
  }, [container])
  const many = selected.length >= 2
  return (
    <div
      role="toolbar"
      aria-label={t("toolbar")}
      className="absolute top-3 left-1/2 z-10 flex -translate-x-1/2 items-center gap-0.5 rounded-lg border bg-surface/95 p-1 shadow-sm backdrop-blur-sm"
    >
      <Button
        size="icon-sm"
        variant="ghost"
        disabled={locked}
        aria-label={t("addState")}
        title={`${t("addState")} (S)`}
        onClick={() => commands.addState(undefined, true)}
      >
        <Plus />
      </Button>
      <Button
        size="icon-sm"
        variant="ghost"
        disabled={locked}
        aria-label={t("layout")}
        title={t("layout")}
        onClick={() => commands.layout()}
      >
        <LayoutGrid />
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            size="icon-sm"
            variant="ghost"
            disabled={!many || locked}
            aria-label={t("arrange")}
            title={t("arrange")}
          >
            <AlignStartVertical />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="center">
          <DropdownMenuLabel>{t("align")}</DropdownMenuLabel>
          <DropdownMenuItem onSelect={() => commands.align("left")}>
            <AlignStartVertical />
            {t("alignLeft")}
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => commands.align("center")}>
            <AlignCenterVertical />
            {t("alignCenter")}
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => commands.align("right")}>
            <AlignEndVertical />
            {t("alignRight")}
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => commands.align("top")}>
            <AlignStartHorizontal />
            {t("alignTop")}
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => commands.align("middle")}>
            <AlignCenterHorizontal />
            {t("alignMiddle")}
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => commands.align("bottom")}>
            <AlignEndHorizontal />
            {t("alignBottom")}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuLabel>{t("distribute")}</DropdownMenuLabel>
          <DropdownMenuItem
            disabled={selected.length < 3}
            onSelect={() => commands.distribute("x")}
          >
            <AlignHorizontalSpaceAround />
            {t("distributeX")}
          </DropdownMenuItem>
          <DropdownMenuItem
            disabled={selected.length < 3}
            onSelect={() => commands.distribute("y")}
          >
            <AlignVerticalSpaceAround />
            {t("distributeY")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <Divider />
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            size="icon-sm"
            variant="ghost"
            aria-label={t("view")}
            title={t("view")}
          >
            <Sliders />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="center">
          <DropdownMenuCheckboxItem checked={grid} onCheckedChange={setGrid}>
            {t("grid")}
          </DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem checked={snap} onCheckedChange={setSnap}>
            {t("snap")}
          </DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem
            checked={minimap}
            onCheckedChange={setMinimap}
          >
            {t("minimap")}
          </DropdownMenuCheckboxItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => commands.resetView()}>
            <RotateCcw />
            {t("resetView")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <Button
        size="icon-sm"
        variant="ghost"
        aria-label={t(locked ? "unlock" : "lock")}
        aria-pressed={locked}
        title={t(locked ? "unlock" : "lock")}
        onClick={() => setLocked(!locked)}
      >
        {locked ? <Lock /> : <LockOpen />}
      </Button>
      <Button
        size="icon-sm"
        variant="ghost"
        aria-label={t(fullscreen ? "exitFullscreen" : "fullscreen")}
        title={t(fullscreen ? "exitFullscreen" : "fullscreen")}
        onClick={() => {
          if (document.fullscreenElement) void document.exitFullscreen()
          else void container.current?.requestFullscreen()
        }}
      >
        {fullscreen ? <Shrink /> : <Expand />}
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            size="icon-sm"
            variant="ghost"
            aria-label={t("exportDiagram")}
            title={t("exportDiagram")}
          >
            <Download />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={() => void commands.exportPng()}>
            PNG
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => commands.exportSvg()}>
            SVG
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => commands.exportDot()}>
            DOT (Graphviz)
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
