"use client"

import {
  ArrowRightToLine,
  CircleDot,
  ClipboardPaste,
  Copy,
  Crosshair,
  LayoutGrid,
  Pencil,
  Plus,
  Spline,
  Trash,
} from "@/components/icons"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { setTransitionSymbols } from "@/lib/automata/edit"
import { useEditorStore } from "@/stores/editor-store"
import { useMachineStore } from "@/stores/machine-store"
import { useTranslations } from "next-intl"
import { useCommands } from "../commands"

export function CanvasMenu() {
  const t = useTranslations("canvas")
  const menu = useEditorStore((state) => state.menu)
  const setMenu = useEditorStore((state) => state.setMenu)
  const setSymbolTarget = useEditorStore((state) => state.setSymbolTarget)
  const selected = useEditorStore((state) => state.selected)
  const clipboard = useEditorStore((state) => state.clipboard)
  const edit = useMachineStore((state) => state.edit)
  const machine = useMachineStore((state) => state.machine)
  const commands = useCommands()
  if (!menu) return null
  const state = machine.states.find((entry) => entry.id === menu.id)
  const targets =
    menu.kind === "node" && menu.id
      ? selected.includes(menu.id)
        ? selected
        : [menu.id]
      : []
  return (
    <DropdownMenu open onOpenChange={(open) => !open && setMenu(null)}>
      <DropdownMenuTrigger asChild>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute size-px"
          style={{ left: menu.point.x, top: menu.point.y }}
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" sideOffset={2}>
        {menu.kind === "node" && state && (
          <>
            <DropdownMenuItem onSelect={() => commands.rename(state.id)}>
              <Pencil />
              {t("rename")}
              <DropdownMenuShortcut>↵</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem
              disabled={machine.initialStateId === state.id}
              onSelect={() => commands.setInitial(state.id)}
            >
              <ArrowRightToLine />
              {t("setInitial")}
              <DropdownMenuShortcut>I</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={() => commands.toggleAccepting(targets)}
            >
              <CircleDot />
              {state.isAccepting ? t("unsetAccepting") : t("setAccepting")}
              <DropdownMenuShortcut>A</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={() =>
                setSymbolTarget({
                  from: state.id,
                  to: state.id,
                  point: menu.point,
                })
              }
            >
              <Spline />
              {t("addLoop")}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => commands.duplicate(targets)}>
              <Copy />
              {t("duplicate")}
              <DropdownMenuShortcut>⌘D</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => commands.copy(targets)}>
              <Copy />
              {t("copy")}
              <DropdownMenuShortcut>⌘C</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem
              destructive
              onSelect={() => commands.deleteSelection(targets)}
            >
              <Trash />
              {t("delete")}
              <DropdownMenuShortcut>⌫</DropdownMenuShortcut>
            </DropdownMenuItem>
          </>
        )}
        {menu.kind === "edge" && menu.from && menu.to && (
          <>
            <DropdownMenuItem
              onSelect={() =>
                setSymbolTarget({
                  from: menu.from!,
                  to: menu.to!,
                  point: menu.point,
                })
              }
            >
              <Pencil />
              {t("editSymbols")}
            </DropdownMenuItem>
            <DropdownMenuItem
              destructive
              onSelect={() =>
                edit((current) =>
                  setTransitionSymbols(current, menu.from!, menu.to!, []),
                )
              }
            >
              <Trash />
              {t("deleteTransition")}
            </DropdownMenuItem>
          </>
        )}
        {menu.kind === "pane" && (
          <>
            <DropdownMenuItem
              onSelect={() => commands.addState(menu.flow, true)}
            >
              <Plus />
              {t("addStateHere")}
              <DropdownMenuShortcut>S</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem
              disabled={!clipboard}
              onSelect={() => commands.paste(menu.flow)}
            >
              <ClipboardPaste />
              {t("paste")}
              <DropdownMenuShortcut>⌘V</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => commands.layout()}>
              <LayoutGrid />
              {t("layout")}
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => commands.fit()}>
              <Crosshair />
              {t("fit")}
              <DropdownMenuShortcut>F</DropdownMenuShortcut>
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
