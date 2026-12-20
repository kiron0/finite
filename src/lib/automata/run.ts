import type { Automaton } from "@/types/automata"
import {
  analyze,
  complement,
  concatenate,
  DeterminismError,
  equivalence,
  inclusion,
  LimitError,
  minimizeDfa,
  product,
  removeEpsilon,
  shortestAccepted,
  star,
  subsetConstruction,
  type ProductOperation,
} from "./algorithms"
import { validateMachine } from "./validation"
import { automatonSchema } from "./validation/schema"

export type AlgorithmRequest =
  | { op: "subset"; machine: Automaton }
  | { op: "remove-epsilon"; machine: Automaton }
  | { op: "epsilon-to-dfa"; machine: Automaton }
  | { op: "minimize"; machine: Automaton }
  | { op: "equivalence"; machine: Automaton; other: Automaton }
  | { op: "inclusion"; machine: Automaton; other: Automaton }
  | {
      op: "product"
      machine: Automaton
      other: Automaton
      operation: ProductOperation
    }
  | { op: "concatenate"; machine: Automaton; other: Automaton }
  | { op: "complement"; machine: Automaton }
  | { op: "star"; machine: Automaton }
  | { op: "emptiness"; machine: Automaton }

export type AlgorithmResponse =
  | { ok: true; value: unknown }
  | { ok: false; error: "limit" | "determinism" | "invalid" | "unknown" }

export function runAlgorithm(request: AlgorithmRequest): AlgorithmResponse {
  try {
    const inputs =
      "other" in request ? [request.machine, request.other] : [request.machine]
    if (
      inputs.some(
        (machine) =>
          !validateMachine(machine, { strict: false, tokenMode: true }).isValid,
      )
    )
      return { ok: false, error: "invalid" }
    const value = (() => {
      switch (request.op) {
        case "subset":
        case "epsilon-to-dfa":
          return subsetConstruction(request.machine, { limit: 500 })
        case "remove-epsilon":
          return removeEpsilon(request.machine, 5000)
        case "minimize":
          return minimizeDfa(request.machine)
        case "equivalence":
          return equivalence(request.machine, request.other)
        case "inclusion":
          return inclusion(request.machine, request.other)
        case "product":
          return {
            machine: product(request.machine, request.other, request.operation),
          }
        case "concatenate":
          return { machine: concatenate(request.machine, request.other) }
        case "complement":
          return { machine: complement(request.machine) }
        case "star":
          return { machine: star(request.machine) }
        case "emptiness":
          return {
            shortest: shortestAccepted(request.machine),
            analysis: analyze(request.machine),
          }
      }
    })()
    if ("machine" in value && !automatonSchema.safeParse(value.machine).success)
      return { ok: false, error: "limit" }
    return { ok: true, value }
  } catch (error) {
    if (error instanceof LimitError) return { ok: false, error: "limit" }
    if (error instanceof DeterminismError)
      return { ok: false, error: "determinism" }
    return { ok: false, error: "unknown" }
  }
}
