"use client"

import { ArrowRight } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { keep } from "@/hooks/use-kept-state"
import { useRouter } from "@/i18n/navigation"
import { tokenize } from "@/lib/automata/engine/tokenize"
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
  children,
  ...props
}: {
  machine: Automaton
  name?: string
  input?: string
  practice?: string | null
  children: ReactNode
} & Omit<ComponentProps<typeof Button>, "onClick">) {
  const router = useRouter()
  return (
    <Button
      {...props}
      onClick={() => {
        const store = useMachineStore.getState()
        const id = nanoid()
        store.load(
          {
            ...structuredClone(machine),
            id,
            name: name ?? machine.name,
          },
          null,
          input ?? "",
        )
        keep(
          "simulator.tokens",
          machine.alphabet.some((symbol) => tokenize(symbol).length > 1),
        )
        useEditorStore.getState().setPractice(practice ?? null, id)
        router.push("/simulator")
      }}
    >
      {children}
      <ArrowRight />
    </Button>
  )
}
