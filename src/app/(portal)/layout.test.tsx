import { beforeEach, describe, expect, it, vi } from 'vitest'

const headerValues = new Map<string, string>()
vi.mock('next/headers', () => ({ headers: vi.fn(async () => ({ get: (name: string) => headerValues.get(name) ?? null })) }))
vi.mock('next/navigation', () => ({ redirect: vi.fn((to: string) => { throw new Error(`REDIRECT ${to}`) }) }))
vi.mock('@/lib/auth/session', () => ({ getSessionUser: vi.fn() }))
vi.mock('@/components/app-shell/portal-layout-client', () => ({ PortalLayoutClient: ({ children }: { children: React.ReactNode }) => children }))

import { getSessionUser } from '@/lib/auth/session'
import PortalLayout from '@/app/(portal)/layout'

const sessionUser = getSessionUser as unknown as ReturnType<typeof vi.fn>

describe('portal layout', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    headerValues.clear()
  })

  it('redirects an expired session to /?next=<x-portal-path>', async () => {
    sessionUser.mockResolvedValue(null)
    headerValues.set('x-portal-path', '/tasks/task-1?department=DUIM')
    await expect(PortalLayout({ children: null })).rejects.toThrow('REDIRECT /?next=%2Ftasks%2Ftask-1%3Fdepartment%3DDUIM')
  })

  it('redirects to / when the path is missing or unsafe', async () => {
    sessionUser.mockResolvedValue(null)
    await expect(PortalLayout({ children: null })).rejects.toThrow('REDIRECT /')
    headerValues.set('x-portal-path', '//dis.example')
    await expect(PortalLayout({ children: null })).rejects.toThrow(/^REDIRECT \/$/)
  })

  it('renders the portal for a valid session', async () => {
    sessionUser.mockResolvedValue({ id: 'user-1', name: 'Ada', role: 'user', department: 'GMIM' })
    await expect(PortalLayout({ children: 'içerik' })).resolves.toBeTruthy()
  })
})
