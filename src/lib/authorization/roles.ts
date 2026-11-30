import type { SessionUser } from '@/lib/auth/session-repository'
import { AuthorizationError } from '@/lib/authorization/errors'

export function requireRole(user: SessionUser, roles: SessionUser['role'][]): void {
  if (!roles.includes(user.role)) throw new AuthorizationError('FORBIDDEN')
}

// Managers are Temsilci (admin), Bölüm Başkanı (baskan) and Dekan (dekan); everyone else is an Ar.Gör.
export function isManager(user: SessionUser): boolean {
  return user.role === 'admin' || user.role === 'baskan' || user.role === 'dekan'
}
