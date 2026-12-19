import { Config } from "@/config"
import type { MetadataRoute } from "next"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${Config.title} — ${Config.slogan}`,
    short_name: Config.title,
    description: Config.description,
    start_url: "/",
    display: "standalone",
    background_color: "#fafafa",
    theme_color: "#141415",
    categories: ["education"],
    icons: [
      { src: "/logo.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/favicon.ico", sizes: "48x48", type: "image/x-icon" },
    ],
  }
}
