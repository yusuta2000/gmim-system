// @vitest-environment node
// getSessionUser is wrapped in React cache() so one page render reads the session once (K07). React only
// memoizes inside a server request scope, which Vitest does not have; these tests pin what must hold anyway:
// the user always follows the cookie of the current call, never a previous caller's.
import { beforeEach, describe, expect, it, vi } from 'vitest'

const cookieState = vi.hoisted(() => ({ token: undefined as string | undefined }))
vi.mock('next/headers', () => ({
  cookies: async () => ({ get: () => (cookieState.token ? { value: cookieState.token } : undefined) }),
}))

const findSessionUser = vi.hoisted(() => vi.fn())
vi.mock('@/lib/auth/session-repository', () => ({ sessionRepository: { findSessionUser } }))

import { hashSessionToken } from '@/lib/auth/session-token'
import { getSessionUser, requireSession } from '@/lib/auth/session'

const ada = { id: 'user-1', name: 'Ada', role: 'user', department: 'GMIM' }
const bora = { id: 'admin-1', name: 'Bora', role: 'admin', department: 'DUIM' }

describe('getSessionUser', () => {
  beforeEach(async () => {
    findSessionUser.mockReset()
    const adaHash = await hashSessionToken('token-ada')
    const boraHash = await hashSessionToken('token-bora')
    findSessionUser.mockImplementation(async (hash: string) => (hash === adaHash ? ada : hash === boraHash ? bora : null))
  })

  it('does not share a user between two sessions in sequence', async () => {
    cookieState.token = 'token-ada'
    expect(await getSessionUser()).toEqual(ada)

    cookieState.token = 'token-bora'
    expect(await getSessionUser()).toEqual(bora)
    expect(await requireSession()).toEqual(bora)

    cookieState.token = undefined
    expect(await getSessionUser()).toBeNull()
    await expect(requireSession()).rejects.toThrow('UNAUTHENTICATED')
  })

  it('looks a session up by the hash of its token, never the token itself', async () => {
    cookieState.token = 'token-ada'
    await getSessionUser()
    expect(findSessionUser).toHaveBeenCalledWith(await hashSessionToken('token-ada'))
  })
})
