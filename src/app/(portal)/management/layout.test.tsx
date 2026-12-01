import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/auth/session', () => ({ getSessionUser: vi.fn() }))

import { getSessionUser } from '@/lib/auth/session'
import ManagementLayout from '@/app/(portal)/management/layout'

const sessionUser = getSessionUser as unknown as ReturnType<typeof vi.fn>

describe('management pages are for managers only', () => {
  beforeEach(() => vi.clearAllMocks())

  it('user is sent to the task list', async () => {
    sessionUser.mockResolvedValue({ id: 'user-1', role: 'user', department: 'GMIM' })
    await expect(ManagementLayout({ children: 'içerik' })).rejects.toThrow('NEXT_REDIRECT /tasks')
  })

  it('a signed-out visitor is sent to the task list', async () => {
    sessionUser.mockResolvedValue(null)
    await expect(ManagementLayout({ children: 'içerik' })).rejects.toThrow('NEXT_REDIRECT /tasks')
  })

  it.each(['admin', 'baskan', 'dekan'])('%s sees the page', async (role) => {
    sessionUser.mockResolvedValue({ id: `${role}-1`, role, department: 'GMIM' })
    await expect(ManagementLayout({ children: 'içerik' })).resolves.toBe('içerik')
  })
})
