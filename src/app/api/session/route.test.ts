import { beforeEach, describe, expect, it, vi } from 'vitest'
import { hasPasswordKey, project, storedAssistant } from '@/test/prisma-projection'

const cookieJar = vi.hoisted(() => new Map<string, string>())
vi.mock('next/headers', () => ({
  cookies: async () => ({ get: (name: string) => (cookieJar.has(name) ? { name, value: cookieJar.get(name) } : undefined) }),
}))
vi.mock('@/lib/db', () => ({ db: { session: { findFirst: vi.fn() } } }))

import { db } from '@/lib/db'
import { SESSION_COOKIE } from '@/lib/auth/session'
import { hashSessionToken } from '@/lib/auth/session-token'
import { GET } from '@/app/api/session/route'

const findFirst = db.session.findFirst as unknown as ReturnType<typeof vi.fn>
const storedSession = { id: 'session-1', tokenHash: '', expiresAt: new Date('2099-01-01T00:00:00.000Z'), userId: storedAssistant.id, user: storedAssistant }

describe('GET /api/session', () => {
  beforeEach(() => {
    cookieJar.clear()
    findFirst.mockReset()
    findFirst.mockImplementation(async (args) => project(storedSession, args))
  })

  it('is 401 without a session cookie and does not query the database', async () => {
    const response = await GET()
    expect(response.status).toBe(401)
    expect(findFirst).not.toHaveBeenCalled()
  })

  it('is 401 when the token matches no live session', async () => {
    cookieJar.set(SESSION_COOKIE, 'stale-token')
    findFirst.mockResolvedValue(null)
    expect((await GET()).status).toBe(401)
  })

  it('looks the session up by the token hash, never the raw token', async () => {
    cookieJar.set(SESSION_COOKIE, 'live-token')
    await GET()
    expect(findFirst).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({ tokenHash: await hashSessionToken('live-token') }),
    }))
  })

  it('returns only who is signed in: id, name, role and department (ADR-0002)', async () => {
    cookieJar.set(SESSION_COOKIE, 'live-token')
    const response = await GET()
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body).toEqual({ user: { id: 'user-1', name: 'User One', role: 'user', department: 'GMIM' } })
    expect(hasPasswordKey(body)).toBe(false)
  })
})
