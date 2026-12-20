import { automatonSchema } from "@/lib/automata/validation/schema"
import type { Automaton } from "@/types/automata"
import Dexie, { type EntityTable } from "dexie"
import { nanoid } from "nanoid"

export interface ProjectRecord {
  id: string
  name: string
  machine: Automaton
  favorite: boolean
  createdAt: string
  updatedAt: string
  openedAt: string
  schemaVersion: 1
}

class FiniteDatabase extends Dexie {
  projects!: EntityTable<ProjectRecord, "id">
  constructor() {
    // Keep the original database name so existing projects remain available.
    super("finit")
    this.version(1).stores({
      projects: "id, name, updatedAt, openedAt, favorite",
    })
  }
}

let instance: FiniteDatabase | null = null

function database() {
  if (typeof indexedDB === "undefined") throw new Error("storage-unavailable")
  instance ??= new FiniteDatabase()
  return instance
}

export class ConflictError extends Error {
  constructor(public current: ProjectRecord) {
    super("conflict")
    this.name = "ConflictError"
  }
}

export async function listProjects() {
  const records = await database().projects.toArray()
  return records
    .filter((record) => automatonSchema.safeParse(record.machine).success)
    .sort((a, b) => b.openedAt.localeCompare(a.openedAt))
}

export async function getProject(id: string) {
  return (await database().projects.get(id)) ?? null
}

export async function createProject(machine: Automaton, name = machine.name) {
  const now = new Date().toISOString()
  const record: ProjectRecord = {
    id: nanoid(),
    name,
    machine: { ...machine, name },
    favorite: false,
    createdAt: now,
    updatedAt: now,
    openedAt: now,
    schemaVersion: 1,
  }
  await database().projects.add(record)
  return record
}

export async function saveProject(
  id: string,
  machine: Automaton,
  knownUpdatedAt: string | null,
) {
  const db = database()
  return db.transaction("rw", db.projects, async () => {
    const current = await db.projects.get(id)
    const now = new Date().toISOString()
    if (!current) {
      const record: ProjectRecord = {
        id,
        name: machine.name,
        machine,
        favorite: false,
        createdAt: now,
        updatedAt: now,
        openedAt: now,
        schemaVersion: 1,
      }
      await db.projects.add(record)
      return record
    }
    if (knownUpdatedAt && current.updatedAt > knownUpdatedAt)
      throw new ConflictError(current)
    const record = { ...current, name: machine.name, machine, updatedAt: now }
    await db.projects.put(record)
    return record
  })
}

export async function updateProject(
  id: string,
  changes: Partial<Pick<ProjectRecord, "name" | "favorite" | "openedAt">>,
) {
  const current = await getProject(id)
  if (!current) return null
  const record = {
    ...current,
    ...changes,
    machine:
      changes.name !== undefined
        ? { ...current.machine, name: changes.name }
        : current.machine,
  }
  await database().projects.put(record)
  return record
}

export async function duplicateProject(id: string, suffix: string) {
  const current = await getProject(id)
  if (!current) return null
  return createProject(
    { ...current.machine, id: nanoid() },
    `${current.name} ${suffix}`,
  )
}

export async function deleteProject(id: string) {
  await database().projects.delete(id)
}

export async function deleteAllProjects() {
  await database().projects.clear()
}
