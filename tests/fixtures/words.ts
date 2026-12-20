export function wordsThrough(alphabet: readonly string[], length: number) {
  let level: string[][] = [[]]
  const words = [...level]
  for (let i = 0; i < length; i++) {
    level = level.flatMap((word) => alphabet.map((symbol) => [...word, symbol]))
    words.push(...level)
  }
  return words
}
