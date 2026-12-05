import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/auth/session', () => ({ getSessionUser: vi.fn() }))

import { getSessionUser } from '@/lib/auth/session'
import PeoplePage from '@/app/(portal)/people/page'
import PersonPage from '@/app/(portal)/people/[id]/page'

const sessionUser = getSessionUser as unknown as ReturnType<typeof vi.fn>

describe('personnel page is for managers only', () => {
  beforeEach(() => vi.clearAllMocks())

  it('user is sent to the task list', async () => {
    sessionUser.mockResolvedValue({ id: 'user-1', role: 'user', department: 'GMIM' })
    await expect(PeoplePage()).rejects.toThrow('NEXT_REDIRECT /tasks')
  })

  // E3 (ADR-0028): the person record has one address, and an Ar.Gör opens it too (the record endpoint decides what they see).
  it('an Ar.Gör opens a person record by its address', async () => {
    sessionUser.mockResolvedValue({ id: 'user-1', role: 'user', department: 'GMIM' })
    await expect(PersonPage({ params: Promise.resolve({ id: 'user-2' }) })).resolves.toBeTruthy()
  })

  it('keeps the Dekan’s department when opening an old profile address', async () => {
    sessionUser.mockResolvedValue({ id: 'dekan-1', role: 'dekan', department: 'GMIM' })
    await expect(PeoplePage({ searchParams: Promise.resolve({ peek: 'person:p3', department: 'DUIM' }) })).rejects.toThrow('NEXT_REDIRECT /people/p3?department=DUIM')
  })

  // The directory itself is the shared layout's (E3); the page lets a manager in and selects no one.
  it.each(['admin', 'baskan', 'dekan'])('%s gets the screen', async (role) => {
    sessionUser.mockResolvedValue({ id: `${role}-1`, role, department: 'GMIM' })
    await expect(PeoplePage()).resolves.toBeNull()
  })
})
