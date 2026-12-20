"use client"

import { ChevronRight } from "@/components/icons"
import { Button } from "@/components/ui/button"
import type { ComputationNode } from "@/lib/automata/engine/computation-tree"
import { cn } from "@/lib/utils"
import { useTranslations } from "next-intl"
import { useMemo, useState } from "react"

type Tree = { nodes: ComputationNode[]; truncated: boolean }

export function ComputationTree({
  tree,
  labels,
}: {
  tree: Tree
  labels: Map<string, string>
}) {
  const t = useTranslations("trace")
  const { children, onPath } = useMemo(() => {
    const children = new Map<number, number[]>()
    tree.nodes.forEach((node, index) => {
      if (node.parent === null) return
      children.set(node.parent, [...(children.get(node.parent) ?? []), index])
    })
    const onPath = new Set<number>()
    tree.nodes.forEach((node, index) => {
      if (node.status !== "accepting") return
      let cursor: number | null = index
      while (cursor !== null && !onPath.has(cursor)) {
        onPath.add(cursor)
        cursor = tree.nodes[cursor].parent
      }
    })
    return { children, onPath }
  }, [tree])
  const [closed, setClosed] = useState<Set<number>>(new Set())
  function render(index: number) {
    const node = tree.nodes[index]
    const kids = children.get(index) ?? []
    const open = !closed.has(index)
    return (
      <li
        key={index}
        role="treeitem"
        aria-expanded={kids.length ? open : undefined}
        aria-selected={false}
      >
        <div
          className={cn(
            "flex items-center gap-1.5 rounded px-1 py-0.5",
            onPath.has(index) && "bg-highlight text-accent",
          )}
        >
          {kids.length ? (
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              aria-label={t(open ? "collapse" : "expand")}
              onClick={() =>
                setClosed((current) => {
                  const next = new Set(current)
                  if (next.has(index)) next.delete(index)
                  else next.add(index)
                  return next
                })
              }
              className="size-4 text-secondary hover:bg-transparent"
            >
              <ChevronRight
                className={cn(
                  "size-3.5 transition-transform",
                  open && "rotate-90",
                )}
              />
            </Button>
          ) : (
            <span className="size-4" />
          )}
          {node.parent !== null && (
            <span
              className={cn(
                "rounded px-1 font-mono text-xs",
                node.symbol === null
                  ? "bg-muted text-secondary italic"
                  : "text-secondary",
              )}
            >
              {node.symbol ?? "ε"}
            </span>
          )}
          <span className="font-mono">
            {labels.get(node.state) ?? node.state}
          </span>
          <span className="font-mono text-xs text-secondary">
            @{node.inputPosition}
          </span>
          {node.status !== "open" && (
            <span
              className={cn(
                "ms-auto text-xs",
                node.status === "accepting" && "font-medium text-accent",
                node.status === "dead-end" && "text-danger",
                node.status === "merged" && "text-secondary",
              )}
            >
              {t(node.status)}
            </span>
          )}
        </div>
        {kids.length > 0 && open && (
          <ul role="group" className="ms-3 border-s ps-2">
            {kids.map(render)}
          </ul>
        )}
      </li>
    )
  }
  if (!tree.nodes.length) return null
  return (
    <div className="space-y-2">
      <p className="text-xs text-secondary">
        {t(tree.truncated ? "truncated" : "treeAbout")}
      </p>
      <ul
        role="tree"
        aria-label={t("tree")}
        className="max-h-80 overflow-auto rounded-lg border bg-surface p-2 text-sm"
      >
        {render(0)}
      </ul>
    </div>
  )
}
