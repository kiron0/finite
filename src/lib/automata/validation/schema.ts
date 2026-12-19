import { z } from "zod"

const id = z.string().min(1).max(256)
const position = z.strictObject({
  x: z.number().finite(),
  y: z.number().finite(),
})
export const stateSchema = z.strictObject({
  id,
  label: z.string().max(1024),
  position,
  isAccepting: z.boolean(),
})
export const transitionSchema = z.strictObject({
  id,
  from: id,
  to: id,
  symbol: z.string().max(256).nullable(),
})
export const automatonSchema = z.strictObject({
  id,
  name: z.string().max(1024),
  type: z.enum(["dfa", "nfa", "epsilon-nfa"]),
  alphabet: z.array(z.string().max(256)).max(256),
  states: z.array(stateSchema).max(500),
  transitions: z.array(transitionSchema).max(5000),
  initialStateId: id.nullable(),
})
export const automatonProjectSchema = z.strictObject({
  schemaVersion: z.literal(1),
  machine: automatonSchema,
  createdAt: z.iso.datetime({ offset: true }),
  updatedAt: z.iso.datetime({ offset: true }),
})

export function parseProject(input: string) {
  if (
    input.length > 5_000_000 ||
    new TextEncoder().encode(input).byteLength > 5_000_000
  )
    return { ok: false, code: "size" } as const
  let data: unknown
  try {
    data = JSON.parse(input)
  } catch {
    return { ok: false, code: "syntax" } as const
  }
  const parsed = automatonProjectSchema.safeParse(data)
  if (!parsed.success)
    return { ok: false, code: "schema", issues: parsed.error.issues } as const
  const { machine } = parsed.data
  const states = new Set(machine.states.map(({ id }) => id))
  const transitions = new Set(machine.transitions.map(({ id }) => id))
  if (
    states.size !== machine.states.length ||
    transitions.size !== machine.transitions.length ||
    (machine.initialStateId !== null && !states.has(machine.initialStateId)) ||
    machine.transitions.some(
      ({ from, to }) => !states.has(from) || !states.has(to),
    )
  ) {
    return { ok: false, code: "references" } as const
  }
  return { ok: true, project: parsed.data } as const
}
