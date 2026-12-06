import { NextResponse, type NextRequest } from 'next/server'
import { loginHref } from '@/lib/next-path'
import { legacyOpenRecordAddress, legacyPersonAddress } from '@/lib/record-links'

// Runs before every portal page. It only checks that a session cookie exists (no database);
// the portal layout still validates the session. Without a cookie the link goes to login with `next`,
// with one the original path travels on as `x-portal-path` so an expired session can keep it too.
// Same name as SESSION_COOKIE in lib/auth/session (pinned by proxy.test.ts); importing it would pull Prisma into the proxy.
export const PROXY_SESSION_COOKIE = 'itudf_session'
const PORTAL_PATH = /^\/(dashboard|account|more)$|^\/(people|tasks|calendar|points|announcements|management)(\/|$)/

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl
  if (!PORTAL_PATH.test(pathname)) return NextResponse.next()
  // A person's old addresses go to the one record address first (ADR-0028), on every screen.
  const person = legacyPersonAddress(pathname, search)
  if (person) return NextResponse.redirect(new URL(person, request.url))
  // A task or exam preview saved before ADR-0029 stays on its screen, under the open record's name.
  const open = legacyOpenRecordAddress(pathname, search)
  if (open) return NextResponse.redirect(new URL(open, request.url))

  const path = `${pathname}${search}`
  if (!request.cookies.has(PROXY_SESSION_COOKIE)) {
    return NextResponse.redirect(new URL(loginHref(path), request.url))
  }

  const headers = new Headers(request.headers)
  headers.set('x-portal-path', path)
  return NextResponse.next({ request: { headers } })
}

export const config = {
  matcher: [
    '/dashboard', '/people', '/people/:path*', '/account', '/more',
    '/tasks/:path*', '/calendar/:path*', '/points/:path*', '/announcements/:path*', '/management/:path*',
  ],
}
