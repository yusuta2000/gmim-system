import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/auth/session', () => ({ getSessionUser: vi.fn() }))
vi.mock('@/features/people/components/people-screen', () => ({ PeopleScreen: () => null }))

import { getSessionUser } from '@/lib/auth/session'
import PeoplePage from '@/app/(portal)/people/page'

const sessionUser = getSessionUser as unknown as ReturnType<typeof vi.fn>

describe('personnel page is for managers only', () => {
  beforeEach(() => vi.clearAllMocks())

  it('user is sent to the task list', async () => {
    sessionUser.mockResolvedValue({ id: 'user-1', role: 'user', department: 'GMIM' })
    await expect(PeoplePage()).rejects.toThrow('NEXT_REDIRECT /tasks')
  })

  it.each(['admin', 'baskan', 'dekan'])('%s gets the screen', async (role) => {
    sessionUser.mockResolvedValue({ id: `${role}-1`, role, department: 'GMIM' })
    await expect(PeoplePage()).resolves.toBeTruthy()
  })
})
