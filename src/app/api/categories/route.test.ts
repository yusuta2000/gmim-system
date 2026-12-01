import { beforeEach, describe, expect, it, vi } from 'vitest'

const db = vi.hoisted(() => ({ pointCategory: { create: vi.fn(), findMany: vi.fn() } }))
vi.mock('@/lib/db', () => ({ db }))
vi.mock('@/lib/auth/session', () => ({
  requireSession: vi.fn(),
  UnauthenticatedError: class UnauthenticatedError extends Error {},
}))

import { POST } from '@/app/api/categories/route'
import { requireSession } from '@/lib/auth/session'

const session = requireSession as unknown as ReturnType<typeof vi.fn>
const post = (body: unknown) => POST(new Request('http://localhost/api/categories', { method: 'POST', body: JSON.stringify(body) }))

beforeEach(() => {
  vi.clearAllMocks()
  session.mockResolvedValue({ id: 'admin-1', role: 'admin', department: 'GMIM' })
  db.pointCategory.create.mockResolvedValue({ id: 'c-1' })
})

describe('POST /api/categories', () => {
  it('creates a barem with trimmed text and whole points', async () => {
    const response = await post({ name: '  Maslak hafta sonu  ', points: 5, description: '  ' })

    expect(response.status).toBe(201)
    expect(db.pointCategory.create).toHaveBeenCalledWith({ data: { name: 'Maslak hafta sonu', points: 5, description: null } })
  })

  it('rejects an empty name with 400 and a Turkish message', async () => {
    const response = await post({ name: '   ', points: 2 })

    expect(response.status).toBe(400)
    expect((await response.json()).message).toBe('Kategori adı gerekli')
    expect(db.pointCategory.create).not.toHaveBeenCalled()
  })

  it.each([[-1], ['abc'], [2.5], [null], [1001], [Number.NaN]])('rejects points %j with 400 and a Turkish message', async (points) => {
    const response = await post({ name: 'Barem', points })

    expect(response.status).toBe(400)
    expect((await response.json()).message).toBe('Puan 0 ile 1000 arasında bir tam sayı olmalı')
    expect(db.pointCategory.create).not.toHaveBeenCalled()
  })

  it('rejects a name longer than the column should hold', async () => {
    const response = await post({ name: 'a'.repeat(161), points: 2 })

    expect(response.status).toBe(400)
    expect(db.pointCategory.create).not.toHaveBeenCalled()
  })

  it('user gets 403 and nothing is written', async () => {
    session.mockResolvedValue({ id: 'user-1', role: 'user', department: 'GMIM' })
    const response = await post({ name: 'Barem', points: 2 })

    expect(response.status).toBe(403)
    expect(db.pointCategory.create).not.toHaveBeenCalled()
  })

  it('an unsigned request gets 401', async () => {
    const { UnauthenticatedError } = await import('@/lib/auth/session')
    session.mockRejectedValue(new UnauthenticatedError())
    const response = await post({ name: 'Barem', points: 2 })

    expect(response.status).toBe(401)
  })
})
