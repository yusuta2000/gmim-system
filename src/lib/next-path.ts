// Where to go after login. Only a path on this site is accepted, so `next` can never send someone elsewhere.
// Placeholder origin for parsing site paths; never fetched.
export const SITE_PATH_BASE = 'http://portal.invalid'
const MAX_LENGTH = 2048
// Browsers drop tabs and newlines in URLs ("/\t/x" becomes "//x"); refuse any control character.
const CONTROL = /[\u0000-\u001f\u007f]/
const SAFE_PATH = /^\/(?![/\\])/

function isSafe(path: string) {
  return path.length <= MAX_LENGTH && SAFE_PATH.test(path) && !CONTROL.test(path)
}

export function safeNextPath(value: string | null | undefined): string | null {
  if (!value || !isSafe(value)) return null
  try {
    const url = new URL(value, SITE_PATH_BASE)
    if (url.origin !== SITE_PATH_BASE) return null
    const path = `${url.pathname}${url.search}${url.hash}`
    // Check the normalised result too: "/.//x" and "/a/..//x" normalise to "//x" (another host).
    return isSafe(path) ? path : null
  } catch {
    return null
  }
}

export function loginHref(pathWithQuery: string | null | undefined): string {
  const next = safeNextPath(pathWithQuery)
  return next ? `/?next=${encodeURIComponent(next)}` : '/'
}
