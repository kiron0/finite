import { examples } from "@/data/examples"
import type { Automaton } from "@/types/automata"
import { useTranslations } from "next-intl"

const samples = Object.values(examples)

// Translate the built-in titles for display without renaming saved projects.
export function useMachineName() {
  const t = useTranslations("samples")
  return (machine: Pick<Automaton, "id" | "name">) => {
    const sample = samples.find(
      ({ id, name }) => machine.id === id && machine.name === name,
    )
    return sample ? t(sample.type) : machine.name
  }
}
