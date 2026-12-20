import type { Automaton } from "@/types/automata"
import { parseProject } from "../validation/schema"

export const shareLimit = 6000

function toBase64Url(bytes: Uint8Array) {
  let binary = ""
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary)
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "")
}

function fromBase64Url(value: string) {
  const padded = value.replaceAll("-", "+").replaceAll("_", "/")
  const binary = atob(padded + "=".repeat((4 - (padded.length % 4)) % 4))
  return Uint8Array.from(binary, (character) => character.charCodeAt(0))
}

const decodedLimit = 5_000_000

async function pipe(
  bytes: Uint8Array,
  stream: CompressionStream | DecompressionStream,
  limit = Infinity,
) {
  const reader = new Blob([bytes as BlobPart])
    .stream()
    .pipeThrough(stream)
    .getReader()
  const chunks: Uint8Array[] = []
  let size = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.byteLength
    if (size > limit) {
      await reader.cancel()
      throw new RangeError("Decoded snapshot is too large")
    }
    chunks.push(value)
  }
  const output = new Uint8Array(size)
  let offset = 0
  for (const chunk of chunks) {
    output.set(chunk, offset)
    offset += chunk.byteLength
  }
  return output
}

export async function encodeSnapshot(machine: Automaton) {
  const { id, name, type, alphabet, states, transitions, initialStateId } =
    machine
  const json = JSON.stringify({
    id,
    name,
    type,
    alphabet,
    states,
    transitions,
    initialStateId,
  })
  const compressed = await pipe(
    new TextEncoder().encode(json),
    new CompressionStream("deflate-raw"),
  )
  return toBase64Url(compressed)
}

export async function decodeSnapshot(payload: string) {
  if (!payload || payload.length > 200_000) return null
  try {
    const bytes = await pipe(
      fromBase64Url(payload),
      new DecompressionStream("deflate-raw"),
      decodedLimit,
    )
    const machine = JSON.parse(new TextDecoder().decode(bytes))
    const now = new Date().toISOString()
    const parsed = parseProject(
      JSON.stringify({
        schemaVersion: 1,
        machine,
        createdAt: now,
        updatedAt: now,
      }),
    )
    return parsed.ok ? parsed.project.machine : null
  } catch {
    return null
  }
}
