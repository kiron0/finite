"use client"

import { Search } from "@/components/icons"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { usePathname, useRouter } from "@/i18n/navigation"
import { useTheme } from "@/providers/theme"
import { useEditorStore } from "@/stores/editor-store"
import { useMachineStore } from "@/stores/machine-store"
import { usePreferences } from "@/stores/preferences-store"
import type { MachineType } from "@/types/automata"
import { rememberLocale } from "@/utils/locale"
import { Command } from "cmdk"
import { useLocale, useTranslations } from "next-intl"
import { useCommands } from "../simulator/commands"

type Item = { id: string; label: string; run: () => void; keywords?: string }

export function CommandMenu({ onShare }: { onShare?: () => void }) {
  const t = useTranslations("palette")
  const open = useEditorStore((state) => state.paletteOpen)
  const setOpen = useEditorStore((state) => state.setPaletteOpen)
  const setShortcuts = useEditorStore((state) => state.setShortcutsOpen)
  const commands = useCommands()
  const router = useRouter()
  const pathname = usePathname()
  const locale = useLocale()
  const { resolvedTheme, setTheme } = useTheme()
  const undo = useMachineStore((state) => state.undo)
  const redo = useMachineStore((state) => state.redo)
  const loadExample = useMachineStore((state) => state.loadExample)
  const setType = useMachineStore((state) => state.setType)
  const preferences = usePreferences()
  const groups: { heading: string; items: Item[] }[] = [
    {
      heading: t("edit"),
      items: [
        {
          id: "add",
          label: t("addState"),
          run: () => commands.addState(undefined, true),
        },
        { id: "layout", label: t("layout"), run: () => commands.layout() },
        { id: "fit", label: t("fit"), run: () => commands.fit() },
        { id: "undo", label: t("undo"), run: undo },
        { id: "redo", label: t("redo"), run: redo },
        ...(["dfa", "nfa", "epsilon-nfa"] as MachineType[]).flatMap((type) => [
          {
            id: `type-${type}`,
            label: t("switchType", {
              type: type === "epsilon-nfa" ? "ε-NFA" : type.toUpperCase(),
            }),
            run: () => setType(type),
          },
          {
            id: `example-${type}`,
            label: t("loadExample", {
              type: type === "epsilon-nfa" ? "ε-NFA" : type.toUpperCase(),
            }),
            run: () => loadExample(type),
          },
        ]),
      ],
    },
    {
      heading: t("canvas"),
      items: [
        {
          id: "grid",
          label: t("grid"),
          run: () => preferences.setGrid(!preferences.grid),
        },
        {
          id: "snap",
          label: t("snap"),
          run: () => preferences.setSnap(!preferences.snap),
        },
        {
          id: "minimap",
          label: t("minimap"),
          run: () => preferences.setMinimap(!preferences.minimap),
        },
      ],
    },
    {
      heading: t("export"),
      items: [
        {
          id: "json",
          label: t("exportJson"),
          run: () => commands.exportJson(),
        },
        {
          id: "png",
          label: t("exportPng"),
          run: () => void commands.exportPng(),
        },
        { id: "svg", label: t("exportSvg"), run: () => commands.exportSvg() },
        { id: "dot", label: t("exportDot"), run: () => commands.exportDot() },
        { id: "csv", label: t("exportCsv"), run: () => commands.exportCsv() },
        ...(onShare ? [{ id: "share", label: t("share"), run: onShare }] : []),
      ],
    },
    {
      heading: t("go"),
      items: [
        { id: "home", label: t("home"), run: () => router.push("/") },
        {
          id: "simulator",
          label: t("simulator"),
          run: () => router.push("/simulator"),
        },
        {
          id: "examples",
          label: t("examples"),
          run: () => router.push("/examples"),
        },
        { id: "learn", label: t("learn"), run: () => router.push("/learn") },
        {
          id: "converter",
          label: t("converter"),
          run: () => router.push("/converter"),
        },
        {
          id: "playground",
          label: t("playground"),
          run: () => router.push("/playground"),
        },
        {
          id: "projects",
          label: t("projects"),
          run: () => router.push("/projects"),
        },
      ],
    },
    {
      heading: t("settings"),
      items: [
        {
          id: "theme",
          label: t("theme"),
          run: () => setTheme(resolvedTheme === "dark" ? "light" : "dark"),
        },
        {
          id: "language",
          label: t("language"),
          run: () => {
            const target = locale === "en" ? "bn" : "en"
            rememberLocale(target)
            router.replace(pathname, { locale: target })
          },
        },
        {
          id: "shortcuts",
          label: t("shortcuts"),
          run: () => setShortcuts(true),
        },
      ],
    },
  ]
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-lg gap-0 overflow-hidden p-0">
        <DialogTitle className="sr-only">{t("title")}</DialogTitle>
        <Command label={t("title")} className="flex flex-col">
          <div className="flex items-center gap-2 border-b px-3">
            <Search className="size-4 text-secondary" aria-hidden="true" />
            <Command.Input
              autoFocus
              placeholder={t("placeholder")}
              className="h-11 flex-1 bg-transparent text-sm outline-none placeholder:text-secondary"
            />
          </div>
          <Command.List className="max-h-80 overflow-auto p-1">
            <Command.Empty className="px-3 py-6 text-center text-sm text-secondary">
              {t("empty")}
            </Command.Empty>
            {groups.map((group) => (
              <Command.Group
                key={group.heading}
                heading={group.heading}
                className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-secondary"
              >
                {group.items.map((item) => (
                  <Command.Item
                    key={item.id}
                    value={`${item.label} ${item.id}`}
                    onSelect={() => {
                      setOpen(false)
                      item.run()
                    }}
                    className="cursor-default rounded-md px-2 py-1.5 text-sm data-[selected=true]:bg-muted"
                  >
                    {item.label}
                  </Command.Item>
                ))}
              </Command.Group>
            ))}
          </Command.List>
        </Command>
      </DialogContent>
    </Dialog>
  )
}
