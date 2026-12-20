"use client"

import { ArrowRight } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { useRouter } from "@/i18n/navigation"
import { useEditorStore } from "@/stores/editor-store"
import { useMachineStore } from "@/stores/machine-store"
import type { Automaton } from "@/types/automata"
import { nanoid } from "nanoid"
import type { ComponentProps, ReactNode } from "react"

export function OpenMachine({
  machine,
  name,
  input,
  practice,
  href = "/simulator",
  children,
  ...props
}: {
  machine: Automaton
  name?: string
  input?: string
  practice?: string | null
  href?: "/simulator" | "/converter"
  children: ReactNode
} & Omit<ComponentProps<typeof Button>, "onClick">) {
  const router = useRouter()
  return (
    <Button
      {...props}
      onClick={() => {
        const store = useMachineStore.getState()
        if (href === "/simulator") store.setProject(null)
        const id = nanoid()
        store.load({
          ...structuredClone(machine),
          id,
          name: name ?? machine.name,
        })
        if (input !== undefined) store.setInput(input)
        useEditorStore.getState().setPractice(practice ?? null, id)
        router.push(href)
      }}
    >
      {children}
      <ArrowRight />
    </Button>
  )
}
