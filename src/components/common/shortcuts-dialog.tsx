"use client"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Kbd } from "@/components/ui/kbd"
import { shortcuts } from "@/config/shortcuts"
import { useEditorStore } from "@/stores/editor-store"
import { useTranslations } from "next-intl"

export function ShortcutsDialog() {
  const t = useTranslations("shortcuts")
  const open = useEditorStore((state) => state.shortcutsOpen)
  const setOpen = useEditorStore((state) => state.setShortcutsOpen)
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent closeLabel={t("close")} className="max-w-xl">
        <DialogHeader>
          <DialogTitle>{t("title")}</DialogTitle>
          <DialogDescription>{t("description")}</DialogDescription>
        </DialogHeader>
        <dl className="grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2">
          {shortcuts.map((shortcut) => (
            <div
              key={shortcut.action}
              className="flex items-center justify-between gap-3 border-b py-1.5"
            >
              <dt>{t(shortcut.action)}</dt>
              <dd className="flex shrink-0 gap-1">
                {shortcut.keys.map((key) => (
                  <Kbd key={key}>{key}</Kbd>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </DialogContent>
    </Dialog>
  )
}
