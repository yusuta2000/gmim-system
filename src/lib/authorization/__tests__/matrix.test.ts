import { describe, expect, it } from 'vitest'
import { assertDepartmentAccess } from '@/lib/authorization/department'
import { AuthorizationError } from '@/lib/authorization/errors'
import { assertCanManageAccount, canManageAccount, requireRole, shownRole } from '@/lib/authorization/roles'
import type { SessionUser } from '@/lib/auth/session-repository'

const cases: Array<[SessionUser['role'], SessionUser['department'], SessionUser['department'], boolean]> = [
  ['user', 'GMIM', 'GMIM', true], ['user', 'GMIM', 'DUIM', false],
  ['user', 'DUIM', 'GMIM', false], ['user', 'DUIM', 'DUIM', true],
  ['admin', 'GMIM', 'GMIM', true], ['admin', 'GMIM', 'DUIM', false],
  ['admin', 'DUIM', 'GMIM', false], ['admin', 'DUIM', 'DUIM', true],
  ['baskan', 'GMIM', 'GMIM', true], ['baskan', 'GMIM', 'DUIM', false],
  ['baskan', 'DUIM', 'GMIM', false], ['baskan', 'DUIM', 'DUIM', true],
  ['dekan', 'GMIM', 'GMIM', true], ['dekan', 'GMIM', 'DUIM', true],
  ['dekan', 'DUIM', 'GMIM', true], ['dekan', 'DUIM', 'DUIM', true],
]

describe('authorization policy', () => {
  it.each(cases)('%s in %s accessing %s is %s', (role, userDepartment, requestedDepartment, allowed) => {
    const user: SessionUser = { id: 'user-1', role, department: userDepartment }
    if (allowed) expect(() => assertDepartmentAccess(user, requestedDepartment)).not.toThrow()
    else expect(() => assertDepartmentAccess(user, requestedDepartment)).toThrow(AuthorizationError)
  })

  it('rejects roles outside the allowed list', () => {
    const user: SessionUser = { id: 'user-1', role: 'user', department: 'GMIM' }
    try {
      requireRole(user, ['admin'])
      throw new Error('Expected requireRole to throw')
    } catch (error) {
      expect(error).toBeInstanceOf(AuthorizationError)
      expect((error as AuthorizationError).code).toBe('FORBIDDEN')
    }
  })

  // ADR-0002 addendum 2026-12-01: dekan > baskan > admin > user; only a strictly higher rank manages an account.
  const ranks: Array<[string, string, boolean]> = [
    ['dekan', 'baskan', true], ['dekan', 'admin', true], ['dekan', 'user', true], ['dekan', 'dekan', false],
    ['baskan', 'admin', true], ['baskan', 'user', true], ['baskan', 'baskan', false], ['baskan', 'dekan', false],
    ['admin', 'user', true], ['admin', 'admin', false], ['admin', 'baskan', false], ['admin', 'dekan', false],
    ['user', 'user', false], ['user', 'admin', false],
    ['admin', 'unknown', false], ['unknown', 'user', false],
  ]
  it.each(ranks)('%s managing a %s account is %s', (actor, target, allowed) => {
    expect(canManageAccount(actor, target)).toBe(allowed)
    const user = { id: 'actor', role: actor, department: 'GMIM' } as SessionUser
    if (allowed) expect(() => assertCanManageAccount(user, { role: target })).not.toThrow()
    else expect(() => assertCanManageAccount(user, { role: target })).toThrow(AuthorizationError)
  })
})

describe('shownRole', () => {
  it('shows an unlisted Temsilci as an Ar.Gör and leaves every other role as it is', () => {
    expect(shownRole('admin', 'ra8')).toBe('user')
    expect(shownRole('admin', 'other-admin')).toBe('admin')
    expect(shownRole('baskan', 'ra8')).toBe('baskan')
    expect(shownRole('user', 'ra8')).toBe('user')
  })
})
