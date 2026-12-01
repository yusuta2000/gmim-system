import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('next/navigation', () => ({ redirect: vi.fn((to: string) => { throw new Error(`REDIRECT ${to}`) }) }))
vi.mock('@/lib/auth/session', () => ({ getSessionUser: vi.fn() }))
vi.mock('@/app/portal-client', () => ({ default: (props: { next?: string }) => props }))
const cookie = vi.hoisted(() => ({ value: undefined as string | undefined }))
vi.mock('next/headers', () => ({ cookies: async () => ({ get: (name: string) => (name === 'portal_department' && cookie.value ? { value: cookie.value } : undefined) }) }))

import { getSessionUser } from '@/lib/auth/session'
import HomePage from '@/app/page'

const sessionUser = getSessionUser as unknown as ReturnType<typeof vi.fn>
const page = (next?: string | string[], extra: Record<string, string> = {}) => HomePage({ searchParams: Promise.resolve({ ...(next === undefined ? {} : { next }), ...extra }) })

describe('home page', () => {
  beforeEach(() => { vi.clearAllMocks(); cookie.value = undefined })

  it('sends a signed-in person to a safe next', async () => {
    sessionUser.mockResolvedValue({ id: 'user-1', role: 'user', department: 'GMIM' })
    await expect(page('/tasks/task-1')).rejects.toThrow('REDIRECT /tasks/task-1')
  })

  it('sends a signed-in person to /dashboard when next is missing or unsafe', async () => {
    sessionUser.mockResolvedValue({ id: 'user-1', role: 'user', department: 'GMIM' })
    await expect(page()).rejects.toThrow(/^REDIRECT \/dashboard$/)
    await expect(page('//dis.example')).rejects.toThrow(/^REDIRECT \/dashboard$/)
  })

  it('hands a safe next to the login form when signed out', async () => {
    sessionUser.mockResolvedValue(null)
    expect((await page('/tasks/task-1')).props).toEqual({ term: expect.any(String), next: '/tasks/task-1' })
    expect((await page('https://dis.example')).props).toEqual({ term: expect.any(String) })
  })

  it('reads the chosen department on the server: the address first, then the cookie (D14, K09)', async () => {
    sessionUser.mockResolvedValue(null)
    cookie.value = 'DUIM'
    expect((await page()).props).toEqual({ term: expect.any(String), department: 'DUIM' })
    expect((await page(undefined, { department: 'GMIM' })).props).toEqual({ term: expect.any(String), department: 'GMIM' })
    expect((await page('/tasks/task-1')).props).toEqual({ term: expect.any(String), next: '/tasks/task-1', department: 'DUIM' })
    // "Bölüm değiştir" asks for the choice again; a bad value is ignored.
    expect((await page(undefined, { bolum: 'sec' })).props).toEqual({ term: expect.any(String), choosing: true })
    cookie.value = 'XYZ'
    expect((await page()).props).toEqual({ term: expect.any(String) })
  })

  it('hands the current term to the sign-in cover (ADR-0007)', async () => {
    sessionUser.mockResolvedValue(null)
    const element = await page()
    expect(element.props.term).toMatch(/^\d{4}–\d{4} (Güz|Bahar|Yaz)$/)
  })

  it('a department in next beats the cookie (a GMIM mail link on a DUIM device)', async () => {
    sessionUser.mockResolvedValue(null)
    cookie.value = 'DUIM'
    expect((await page('/tasks/x?department=GMIM')).props).toEqual({ term: expect.any(String), next: '/tasks/x?department=GMIM', department: 'GMIM' })
  })

  it('"Bölüm değiştir" asks again even when next carries a department', async () => {
    sessionUser.mockResolvedValue(null)
    cookie.value = 'DUIM'
    expect((await page('/tasks/x?department=GMIM', { bolum: 'sec' })).props).toEqual({ term: expect.any(String), next: '/tasks/x?department=GMIM', choosing: true })
  })
})

