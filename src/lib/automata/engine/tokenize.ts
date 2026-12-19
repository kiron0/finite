const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" })
export const normalizeSymbol = (symbol: string) => symbol.normalize("NFC")
export function tokenize(
  input: string | readonly string[],
  mode: "character" | "token" = "character",
) {
  if (typeof input !== "string") return input.map(normalizeSymbol)
  const normalized = normalizeSymbol(input)
  if (mode === "token")
    return normalized.trim() ? normalized.trim().split(/\s+/u) : []
  return Array.from(segmenter.segment(normalized), ({ segment }) => segment)
}
