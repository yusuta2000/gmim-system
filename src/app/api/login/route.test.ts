import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/db', () => ({
  db: { researchAssistant: { findUnique: vi.fn() } },
}))
vi.mock('@/lib/auth/session-repository', () => ({
  sessionRepository: { createSession: vi.fn() },
}))

import { db } from '@/lib/db'
import { hashPassword } from '@/lib/auth/password'
import { sessionRepository } from '@/lib/auth/session-repository'
import { POST } from '@/app/api/login/route'

const findUnique = db.researchAssistant.findUnique as unknown as ReturnType<typeof vi.fn>
const createSession = sessionRepository.createSession as unknown as ReturnType<typeof vi.fn>

const PASSWORD = 'test-parola-1'
let passwordHash: string

function assistant(overrides: Record<string, unknown> = {}) {
  return { id: 'a1', name: 'Test Kişi', email: 'kisi@example.test', role: 'user', department: 'GMIM', isActive: true, password: null, passwordHash, ...overrides }
}

function login(body: Record<string, unknown>) {
  return POST(new Request('http://localhost/api/login', { method: 'POST', body: JSON.stringify(body) }))
}

beforeAll(async () => { passwordHash = await hashPassword(PASSWORD) })
beforeEach(() => { findUnique.mockReset(); createSession.mockReset() })

describe('POST /api/login', () => {
  it('returns 401 with a Turkish message for a wrong password', async () => {
    findUnique.mockResolvedValue(assistant())
    const res = await login({ email: 'kisi@example.test', password: 'yanlis', department: 'GMIM' })
    expect(res.status).toBe(401)
    expect((await res.json()).error).toBe('E-posta veya şifre hatalı')
    expect(createSession).not.toHaveBeenCalled()
  })

  it('rejects a non-dekan user logging into the other department', async () => {
    findUnique.mockResolvedValue(assistant({ role: 'user', department: 'GMIM' }))
    const res = await login({ email: 'kisi@example.test', password: PASSWORD, department: 'DUIM' })
    expect(res.status).toBe(403)
    expect((await res.json()).error).toBe('Bu bölüme ait bir hesabınız yok. Lütfen doğru bölümü seçin.')
    expect(createSession).not.toHaveBeenCalled()
  })

  it('lets dekan log into both departments', async () => {
    findUnique.mockResolvedValue(assistant({ role: 'dekan', department: 'GMIM' }))
    for (const department of ['GMIM', 'DUIM']) {
      const res = await login({ email: 'kisi@example.test', password: PASSWORD, department })
      expect(res.status).toBe(200)
    }
  })

  it('never returns password or passwordHash', async () => {
    findUnique.mockResolvedValue(assistant({ password: 'duz-metin' }))
    const res = await login({ email: 'kisi@example.test', password: PASSWORD, department: 'GMIM' })
    const body = await res.json()
    expect(body.user).toBeDefined()
    expect(body.user).not.toHaveProperty('password')
    expect(body.user).not.toHaveProperty('passwordHash')
  })

  it('sets the session cookie on success', async () => {
    findUnique.mockResolvedValue(assistant())
    const res = await login({ email: 'kisi@example.test', password: PASSWORD, department: 'GMIM' })
    expect(res.status).toBe(200)
    expect(res.headers.get('set-cookie') ?? '').toMatch(/HttpOnly/i)
    expect(createSession).toHaveBeenCalledTimes(1)
  })

  it('inactive user can currently log in (K16, decision pending)', async () => {
    findUnique.mockResolvedValue(assistant({ isActive: false }))
    const res = await login({ email: 'kisi@example.test', password: PASSWORD, department: 'GMIM' })
    expect(res.status).toBe(200)
  })
})
