import { siteUrl } from "@/config"
import type { MetadataRoute } from "next"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/en/projects", "/bn/projects"],
    },
    sitemap: `${siteUrl()}/sitemap.xml`,
  }
}
