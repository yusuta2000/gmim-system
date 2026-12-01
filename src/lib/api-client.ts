import { loginHref } from '@/lib/next-path'

// One place for browser-to-API calls: reads the body safely and turns every failure into a Turkish message.
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code: string,
    // The parsed error body, for screens that read extra fields (e.g. `previewHash`).
    readonly data: Record<string, unknown> = {},
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

const CODE_MESSAGES: Record<string, string> = {
  UNAUTHENTICATED: 'Oturumunuz kapandı. Yeniden giriş yapın.',
  FORBIDDEN: 'Bu işlem için yetkiniz yok.',
  BAD_REQUEST: 'Gönderilen bilgi eksik ya da hatalı.',
  VALIDATION_ERROR: 'Gönderilen bilgi eksik ya da hatalı.',
  NOT_FOUND: 'Kayıt bulunamadı.',
}
const SERVER_DOWN = 'Sunucuya ulaşılamadı. Biraz sonra yeniden deneyin.'
const NETWORK_DOWN = 'Bağlantı kurulamadı. İnternet bağlantınızı kontrol edin.'
const GENERIC = 'İşlem tamamlanamadı.'
const CODE_LIKE = /^[A-Z][A-Z0-9_]+$/

let redirecting = false
// A page restored from the back/forward cache keeps this flag; a new visit must be able to redirect again.
if (typeof window !== 'undefined') window.addEventListener('pageshow', (event) => { if (event.persisted) redirecting = false })
export function resetUnauthenticatedRedirect() { redirecting = false }

function parse(text: string): Record<string, unknown> | null {
  if (!text) return null
  try {
    const value: unknown = JSON.parse(text)
    return value && typeof value === 'object' ? (value as Record<string, unknown>) : null
  } catch {
    return null
  }
}

function plainText(value: unknown): string | null {
  return typeof value === 'string' && value.trim() && !CODE_LIKE.test(value) ? value : null
}

function errorFrom(status: number, body: Record<string, unknown> | null): ApiError {
  if (!body) return new ApiError(status >= 500 ? SERVER_DOWN : GENERIC, status, status >= 500 ? 'SERVER_ERROR' : 'UNKNOWN')
  const code = typeof body.error === 'string' && CODE_LIKE.test(body.error) ? body.error : 'UNKNOWN'
  const text = plainText(body.message) ?? plainText(body.error)
  return new ApiError(text ?? CODE_MESSAGES[code] ?? (status >= 500 ? SERVER_DOWN : GENERIC), status, code, body)
}

function redirectToLogin() {
  if (redirecting || typeof window === 'undefined' || location.pathname === '/') return
  redirecting = true
  location.assign(loginHref(`${location.pathname}${location.search}${location.hash}`))
}

export async function apiFetch<T = unknown>(url: string, init?: RequestInit & { json?: unknown }): Promise<T> {
  const { json, ...rest } = init ?? {}
  if (json !== undefined) {
    rest.body = JSON.stringify(json)
    const headers = new Headers(rest.headers)
    headers.set('Content-Type', 'application/json')
    rest.headers = headers
  }
  let response: Response
  try {
    response = init ? await fetch(url, rest) : await fetch(url)
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    throw new ApiError(NETWORK_DOWN, 0, 'NETWORK')
  }
  const body = parse(await response.text())
  if (!response.ok) {
    const error = errorFrom(response.status, body)
    if (error.code === 'UNAUTHENTICATED') redirectToLogin()
    throw error
  }
  // A 2xx that is not JSON (an error page from a proxy) is not data.
  if (body === null) throw new ApiError(SERVER_DOWN, response.status, 'SERVER_ERROR')
  return body as T
}
