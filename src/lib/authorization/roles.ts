import type { SessionUser } from '@/lib/auth/session-repository'
import { AuthorizationError } from '@/lib/authorization/errors'

export function requireRole(user: SessionUser, roles: SessionUser['role'][]): void {
  if (!roles.includes(user.role)) throw new AuthorizationError('FORBIDDEN')
}

// Managers are Temsilci (admin), Bölüm Başkanı (baskan) and Dekan (dekan); everyone else is an Ar.Gör.
export function isManager(user: SessionUser): boolean {
  return user.role === 'admin' || user.role === 'baskan' || user.role === 'dekan'
}

// Account management (password reset, passive/active) goes strictly down the ranks, so nobody can take over an
// account at or above their own (ADR-0002 addendum 2026-12-01). Shared with the people screen to hide the buttons.
const ACCOUNT_RANK: Record<string, number> = { user: 0, admin: 1, baskan: 2, dekan: 3 }

export function canManageAccount(actorRole: string, targetRole: string): boolean {
  const actor = ACCOUNT_RANK[actorRole]
  const target = ACCOUNT_RANK[targetRole]
  return actor !== undefined && target !== undefined && target < actor
}

export function assertCanManageAccount(user: SessionUser, target: { role: string }): void {
  if (!canManageAccount(user.role, target.role)) throw new AuthorizationError('FORBIDDEN')
}

// Role changes (Temsilci yap / kaldır) only move people between Ar.Gör and Temsilci, so any manager may make them,
// also on another Temsilci (ADR-0002 madde 9, decision 21 loosened 2026-12-03). Dekan and Başkan roles never change.
export function canChangeRole(actorRole: string, targetRole: string): boolean {
  return ['admin', 'baskan', 'dekan'].includes(actorRole) && ['user', 'admin'].includes(targetRole)
}
