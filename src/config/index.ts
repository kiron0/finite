const title = "Finite"

export const Config = {
  title,
  slogan: "Build. Visualize. Simulate.",
  description:
    "An interactive DFA, NFA and epsilon-NFA simulator with advanced validation, step-by-step visualization and bilingual learning resources.",
  author: {
    name: "Toufiq Hasan Kiron",
    url: "https://github.com/kiron0",
  },
  social: {
    github: "https://github.com/kiron0/finite",
  },
  defaultLocale: "en",
  locales: ["en", "bn"],
  keywords: [
    "DFA simulator",
    "NFA simulator",
    "Epsilon NFA simulator",
    "Finite automata simulator",
    "DFA minimization",
    "NFA to DFA converter",
    "Transition table generator",
    "Theory of Computation",
    "Automata simulator online",
    "অটোমাটা সিমুলেটর",
    "ডিএফএ সিমুলেটর",
    "এনএফএ সিমুলেটর",
    "থিওরি অফ কম্পিউটেশন",
  ],
} as const

export function appName(locale: string) {
  return locale === "bn" ? "ফাইনাইট" : Config.title
}

export function siteUrl() {
  return (
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : "http://localhost:3000")
  ).replace(/\/+$/, "")
}
