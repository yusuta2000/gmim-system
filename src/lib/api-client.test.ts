import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError, apiFetch, resetUnauthenticatedRedirect } from '@/lib/api-client'

function reply(body: string, status = 200, type = 'application/json') {
  return Promise.resolve(new Response(body, { status, headers: { 'Content-Type': type } }))
}

const assign = vi.fn()

beforeEach(() => {
  assign.mockReset()
  resetUnauthenticatedRedirect()
  vi.stubGlobal('location', { pathname: '/tasks', search: '?x=1', hash: '', assign })
})
afterEach(() => vi.unstubAllGlobals())

async function failure(promise: Promise<unknown>): Promise<ApiError> {
  try { await promise } catch (error) { return error as ApiError }
  throw new Error('expected a rejection')
}

describe('apiFetch', () => {
  it('returns parsed JSON on success', async () => {
    vi.stubGlobal('fetch', vi.fn(() => reply('{"items":[1,2]}')))
    expect(await apiFetch<{ items: number[] }>('/api/x')).toEqual({ items: [1, 2] })
  })

  it('sends a json body with its header', async () => {
    const fetchMock = vi.fn(() => reply('{}'))
    vi.stubGlobal('fetch', fetchMock)
    await apiFetch('/api/x', { method: 'POST', json: { a: 1 } })
    const init = (fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1]
    expect(init.body).toBe('{"a":1}')
    expect(new Headers(init.headers).get('Content-Type')).toBe('application/json')
  })

  it('turns a 504 HTML page into a Turkish ApiError instead of a SyntaxError', async () => {
    vi.stubGlobal('fetch', vi.fn(() => reply('<html>Gateway Timeout</html>', 504, 'text/html')))
    const error = await failure(apiFetch('/api/x'))
    expect(error).toBeInstanceOf(ApiError)
    expect(error.status).toBe(504)
    expect(error.message).toBe('Sunucuya ulaşılamadı. Biraz sonra yeniden deneyin.')
  })

  it('turns an empty error body (405) into a Turkish message', async () => {
    vi.stubGlobal('fetch', vi.fn(() => reply('', 405, 'text/plain')))
    const error = await failure(apiFetch('/api/x', { method: 'POST' }))
    expect(error.message).not.toMatch(/JSON|Failed to execute/)
    expect(error.message).toBe('İşlem tamamlanamadı.')
  })

  it('maps FORBIDDEN to the Turkish message', async () => {
    vi.stubGlobal('fetch', vi.fn(() => reply('{"error":"FORBIDDEN"}', 403)))
    const error = await failure(apiFetch('/api/x'))
    expect(error.code).toBe('FORBIDDEN')
    expect(error.message).toBe('Bu işlem için yetkiniz yok.')
  })

  it('maps BAD_REQUEST and NOT_FOUND codes', async () => {
    vi.stubGlobal('fetch', vi.fn(() => reply('{"error":"BAD_REQUEST"}', 400)))
    expect((await failure(apiFetch('/api/x'))).message).toBe('Gönderilen bilgi eksik ya da hatalı.')
    vi.stubGlobal('fetch', vi.fn(() => reply('{"error":"NOT_FOUND"}', 404)))
    expect((await failure(apiFetch('/api/x'))).message).toBe('Kayıt bulunamadı.')
  })

  it('maps a validation code without a message', async () => {
    vi.stubGlobal('fetch', vi.fn(() => reply('{"error":"VALIDATION_ERROR","issues":{}}', 400)))
    expect((await failure(apiFetch('/api/x'))).message).toBe('Gönderilen bilgi eksik ya da hatalı.')
  })

  it('keeps a Turkish server message', async () => {
    vi.stubGlobal('fetch', vi.fn(() => reply('{"error":"CONFLICT","message":"Bu görev zaten işlenmiş"}', 409)))
    const error = await failure(apiFetch('/api/x'))
    expect(error.message).toBe('Bu görev zaten işlenmiş')
    expect(error.code).toBe('CONFLICT')
  })

  it('keeps a Turkish text sent in the error field', async () => {
    vi.stubGlobal('fetch', vi.fn(() => reply('{"error":"Mevcut şifre hatalı"}', 401)))
    const error = await failure(apiFetch('/api/x'))
    expect(error.message).toBe('Mevcut şifre hatalı')
    expect(assign).not.toHaveBeenCalled()
  })

  it('keeps the whole body in data for screens that read extra fields', async () => {
    vi.stubGlobal('fetch', vi.fn(() => reply('{"error":"PREVIEW_REQUIRED","previewHash":"abc"}', 409)))
    const error = await failure(apiFetch('/api/x'))
    expect(error.code).toBe('PREVIEW_REQUIRED')
    expect(error.data).toMatchObject({ previewHash: 'abc' })
  })

  it('redirects once to /?next=<path> on 401', async () => {
    vi.stubGlobal('fetch', vi.fn(() => reply('{"error":"UNAUTHENTICATED"}', 401)))
    const error = await failure(apiFetch('/api/x'))
    expect(error.message).toBe('Oturumunuz kapandı. Yeniden giriş yapın.')
    await failure(apiFetch('/api/y'))
    expect(assign).toHaveBeenCalledTimes(1)
    expect(assign).toHaveBeenCalledWith('/?next=' + encodeURIComponent('/tasks?x=1'))
  })

  it('keeps the code and message of a calendar confirm answer', async () => {
    vi.stubGlobal('fetch', vi.fn(() => reply('{"error":"CONFIRM_REQUIRED","message":"Yine de atansın mı?","sameCourse":false}', 409)))
    const error = await failure(apiFetch('/api/exam-supervisors', { method: 'POST', json: {} }))
    expect(error).toMatchObject({ status: 409, code: 'CONFIRM_REQUIRED', message: 'Yine de atansın mı?' })
  })

  it.each([['an empty', ''], ['a non-JSON', '<html>ok</html>']])('throws SERVER_ERROR on a 2xx with %s body', async (_name, body) => {
    vi.stubGlobal('fetch', vi.fn(() => reply(body, 200, 'text/html')))
    const error = await failure(apiFetch('/api/x'))
    expect(error).toMatchObject({ status: 200, code: 'SERVER_ERROR', message: 'Sunucuya ulaşılamadı. Biraz sonra yeniden deneyin.' })
  })

  it('does not redirect on the login page itself', async () => {
    vi.stubGlobal('location', { pathname: '/', search: '', hash: '', assign })
    vi.stubGlobal('fetch', vi.fn(() => reply('{"error":"UNAUTHENTICATED"}', 401)))
    await failure(apiFetch('/api/x'))
    expect(assign).not.toHaveBeenCalled()
  })

  it('does not redirect on a 401 with another code (wrong current password)', async () => {
    vi.stubGlobal('fetch', vi.fn(() => reply('{"error":"REAUTH_FAILED"}', 401)))
    await failure(apiFetch('/api/x'))
    expect(assign).not.toHaveBeenCalled()
  })

  it('redirects again after the page is restored from the back/forward cache', async () => {
    vi.stubGlobal('fetch', vi.fn(() => reply('{"error":"UNAUTHENTICATED"}', 401)))
    await failure(apiFetch('/api/x'))
    window.dispatchEvent(Object.assign(new Event('pageshow'), { persisted: false }))
    await failure(apiFetch('/api/x'))
    expect(assign).toHaveBeenCalledTimes(1)
    window.dispatchEvent(Object.assign(new Event('pageshow'), { persisted: true }))
    await failure(apiFetch('/api/x'))
    expect(assign).toHaveBeenCalledTimes(2)
  })

  it('reports a connection message on network failure', async () => {
    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new TypeError('Failed to fetch'))))
    const error = await failure(apiFetch('/api/x'))
    expect(error.message).toBe('Bağlantı kurulamadı. İnternet bağlantınızı kontrol edin.')
  })

  it('lets an aborted request through untouched', async () => {
    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new DOMException('x', 'AbortError'))))
    const error = await failure(apiFetch('/api/x'))
    expect(error.name).toBe('AbortError')
  })
})
