import { beforeEach, describe, expect, it, vi } from 'vitest'

const cookieJar = vi.hoisted(() => new Map<string, string>())
vi.mock('next/headers', () => ({
  cookies: async () => ({ get: (name: string) => (cookieJar.has(name) ? { name, value: cookieJar.get(name) } : undefined) }),
}))
vi.mock('@/lib/auth/session-repository', () => ({ sessionRepository: { deleteSession: vi.fn() } }))

import { SESSION_COOKIE } from '@/lib/auth/session'
import { hashSessionToken } from '@/lib/auth/session-token'
import { sessionRepository } from '@/lib/auth/session-repository'
import { POST } from '@/app/api/logout/route'

const deleteSession = sessionRepository.deleteSession as unknown as ReturnType<typeof vi.fn>

describe('POST /api/logout', () => {
  beforeEach(() => {
    cookieJar.clear()
    deleteSession.mockReset()
  })

  it('deletes the session by its token hash and expires the cookie', async () => {
    cookieJar.set(SESSION_COOKIE, 'live-token')
    const response = await POST()

    expect(response.status).toBe(200)
    expect(deleteSession).toHaveBeenCalledWith(await hashSessionToken('live-token'))
    const cookie = response.cookies.get(SESSION_COOKIE)
    expect(cookie?.value).toBe('')
    expect(cookie?.maxAge).toBe(0)
  })

  it('succeeds without a session and deletes nothing', async () => {
    const response = await POST()

    expect(response.status).toBe(200)
    expect(deleteSession).not.toHaveBeenCalled()
    expect(response.cookies.get(SESSION_COOKIE)?.maxAge).toBe(0)
  })
})
