import { SITE_PATH_BASE } from '@/lib/next-path'

// The department chosen on the sign-in screen: a cookie, so the server draws the same screen next time (D14, K09).
// It only picks the screen; the session decides what the person may see.
export const DEPARTMENT_COOKIE = 'portal_department'


export type PortalDepartment = 'GMIM' | 'DUIM'

export function asDepartment(value: unknown): PortalDepartment | undefined {
  return value === 'GMIM' || value === 'DUIM' ? value : undefined
}

// The department a link carries inside `next` (a mail link: /tasks/x?department=GMIM).
export function departmentIn(path: string | null | undefined): PortalDepartment | undefined {
  return path ? asDepartment(new URL(path, SITE_PATH_BASE).searchParams.get('department')) : undefined
}
