"use client"

import {
  addState,
  align,
  autoLayout,
  copyFragment,
  distribute,
  duplicateStates,
  pasteFragment,
  removeStates,
  setInitial,
  toggleAccepting,
  type Alignment,
} from "@/lib/automata/edit"
import {
  tableCsv,
  tableMarkdown,
  toDot,
  toSvg,
} from "@/lib/automata/serializers"
import { encodeSnapshot, shareLimit } from "@/lib/automata/serializers/share"
import { useEditorStore } from "@/stores/editor-store"
import { useMachineStore } from "@/stores/machine-store"
import type { AutomatonProject, Position } from "@/types/automata"
import { copyText } from "@/utils/clipboard"
import {
  downloadBlob,
  downloadText,
  fileName,
  svgToPng,
} from "@/utils/download"

function themeColors() {
  const style = getComputedStyle(document.documentElement)
  const read = (name: string, fallback: string) =>
    style.getPropertyValue(name).trim() || fallback
  return {
    background: read("--surface", "#ffffff"),
    foreground: read("--foreground", "#171717"),
    edge: read("--secondary", "#5d5d65"),
  }
}

export function useCommands() {
  const edit = useMachineStore((state) => state.edit)
  const editor = useEditorStore

  function machine() {
    return useMachineStore.getState().machine
  }
  function selection() {
    const ids = new Set(machine().states.map((state) => state.id))
    return editor.getState().selected.filter((id) => ids.has(id))
  }
  function viewCenter(): Position {
    const center = editor.getState().view?.center()
    return center ? { x: center.x - 28, y: center.y - 28 } : { x: 0, y: 0 }
  }

  return {
    addState(position?: Position, rename = false) {
      let id = ""
      edit((current) => {
        const result = addState(current, { position: position ?? viewCenter() })
        id = result.id
        return result.machine
      })
      editor.getState().select([id])
      if (rename) editor.getState().setEditing(id)
      return id
    },
    deleteSelection(ids = selection()) {
      if (!ids.length) return
      edit((current) => removeStates(current, ids))
      editor.getState().select([])
    },
    duplicate(ids = selection()) {
      if (!ids.length) return
      let created: string[] = []
      edit((current) => {
        const result = duplicateStates(current, ids)
        created = result.ids
        return result.machine
      })
      editor.getState().select(created)
    },
    copy(ids = selection()) {
      if (!ids.length) return false
      editor.getState().setClipboard(copyFragment(machine(), ids))
      return true
    },
    cut(ids = selection()) {
      if (!this.copy(ids)) return
      this.deleteSelection(ids)
    },
    paste(position?: Position) {
      const fragment = editor.getState().clipboard
      if (!fragment?.states.length) return
      const anchor = fragment.states[0].position
      const offset = position
        ? { x: position.x - anchor.x, y: position.y - anchor.y }
        : { x: 40, y: 40 }
      let created: string[] = []
      edit((current) => {
        const result = pasteFragment(current, fragment, offset)
        created = result.ids
        return result.machine
      })
      editor.getState().select(created)
    },
    selectAll() {
      editor.getState().select(machine().states.map((state) => state.id))
    },
    clearSelection() {
      editor.getState().select([])
      editor.getState().setMenu(null)
      editor.getState().setSymbolTarget(null)
      editor.getState().setEditing(null)
    },
    toggleAccepting(ids = selection()) {
      if (ids.length) edit((current) => toggleAccepting(current, ids))
    },
    setInitial(id = selection()[0]) {
      if (id) edit((current) => setInitial(current, id))
    },
    rename(id = selection()[0]) {
      if (id) editor.getState().setEditing(id)
    },
    startTransition(point: Position) {
      const ids = selection()
      if (!ids.length) return false
      editor
        .getState()
        .setSymbolTarget({ from: ids[0], to: ids[1] ?? ids[0], point })
      return true
    },
    layout() {
      edit((current) => autoLayout(current), false)
      window.setTimeout(() => editor.getState().view?.fit(), 50)
    },
    align(mode: Alignment) {
      edit((current) => align(current, selection(), mode), false)
    },
    distribute(axis: "x" | "y") {
      edit((current) => distribute(current, selection(), axis), false)
    },
    fit() {
      editor.getState().view?.fit()
    },
    resetView() {
      editor.getState().view?.reset()
    },
    exportJson() {
      const now = new Date().toISOString()
      const value: AutomatonProject = {
        schemaVersion: 1,
        machine: machine(),
        createdAt: now,
        updatedAt: now,
      }
      downloadText(
        JSON.stringify(value, null, 2),
        fileName(machine().name, "json"),
        "application/json",
      )
    },
    exportSvg() {
      downloadText(
        toSvg(machine(), themeColors()),
        fileName(machine().name, "svg"),
        "image/svg+xml",
      )
    },
    async exportPng() {
      downloadBlob(
        await svgToPng(toSvg(machine(), themeColors())),
        fileName(machine().name, "png"),
      )
    },
    exportDot() {
      downloadText(
        toDot(machine()),
        fileName(machine().name, "dot"),
        "text/vnd.graphviz",
      )
    },
    exportCsv() {
      downloadText(
        tableCsv(machine()),
        fileName(machine().name, "csv"),
        "text/csv",
      )
    },
    copyMarkdown() {
      return copyText(tableMarkdown(machine()))
    },
    async shareLink() {
      const payload = await encodeSnapshot(machine())
      if (payload.length > shareLimit) return "too-large" as const
      const url = new URL(window.location.href)
      url.search = ""
      url.hash = `m=${payload}`
      return (await copyText(url.toString()))
        ? ("copied" as const)
        : ("failed" as const)
    },
  }
}

export type Commands = ReturnType<typeof useCommands>
