import { routing } from "@/i18n/routing"
import createMiddleware from "next-intl/middleware"
import { NextRequest, NextResponse } from "next/server"

const localize = createMiddleware(routing)

export default function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === "/") {
    const locale =
      request.cookies.get("NEXT_LOCALE")?.value === "bn" ? "bn" : "en"
    const url = request.nextUrl.clone()
    url.pathname = `/${locale}`
    return NextResponse.redirect(url)
  }
  return localize(request)
}

export const config = { matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"] }
