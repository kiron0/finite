import { readdirSync, readFileSync, statSync } from "node:fs"
import { join } from "node:path"

const messages = {
  en: JSON.parse(readFileSync("src/i18n/messages/en.json", "utf8")),
  bn: JSON.parse(readFileSync("src/i18n/messages/bn.json", "utf8")),
}

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    return statSync(path).isDirectory()
      ? files(path)
      : /\.tsx?$/.test(name)
        ? [path]
        : []
  })
}

function has(tree: Record<string, unknown>, path: string) {
  let node: unknown = tree
  for (const part of path.split(".")) {
    if (typeof node !== "object" || node === null || !(part in node))
      return false
    node = (node as Record<string, unknown>)[part]
  }
  return true
}

const missing: string[] = []
for (const file of files("src")) {
  const source = readFileSync(file, "utf8")
  const bindings = [
    ...source.matchAll(
      /const (\w+) = (?:useTranslations|await getTranslations)\(\s*(?:"([\w.-]+)"|\{[^}]*namespace: "([\w.-]+)"[^}]*\})\s*\)/g,
    ),
  ]
  for (const [, name, a, b] of bindings) {
    const namespace = a ?? b
    for (const [, key] of source.matchAll(
      new RegExp(`\\b${name}(?:\\.rich)?\\(\\s*"([\\w.-]+)"`, "g"),
    ))
      for (const locale of ["en", "bn"] as const)
        if (!has(messages[locale], `${namespace}.${key}`))
          missing.push(`${locale}: ${namespace}.${key} (${file})`)
  }
}
if (missing.length) {
  console.error([...new Set(missing)].join("\n"))
  process.exit(1)
}
console.log("messages ok")
