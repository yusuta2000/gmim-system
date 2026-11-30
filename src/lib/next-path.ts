// Where to go after login. Only a path on this site is accepted, so `next` can never send someone elsewhere.
const BASE = 'http://portal.invalid'

export function safeNextPath(value: string | null | undefined): string | null {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) return null
  // Browsers drop tabs and newlines in URLs ("/\t/x" becomes "//x"); refuse any control character.
  if (/[\u0000-\u001f\u007f]/.test(value)) return null
  try {
    const url = new URL(value, BASE)
    if (url.origin !== BASE) return null
    return `${url.pathname}${url.search}${url.hash}`
  } catch {
    return null
  }
}

export function loginHref(pathWithQuery: string | null | undefined): string {
  const next = safeNextPath(pathWithQuery)
  return next ? `/?next=${encodeURIComponent(next)}` : '/'
}
