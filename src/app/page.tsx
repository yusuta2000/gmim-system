import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import PortalClient from '@/app/portal-client'
import { DEPARTMENT_COOKIE } from '@/app/portal-department'
import { getSessionUser } from '@/lib/auth/session'
import { safeNextPath } from '@/lib/next-path'

type Search = { next?: string | string[]; department?: string | string[]; bolum?: string | string[] }
const asDepartment = (value: unknown) => (value === 'GMIM' || value === 'DUIM' ? value : undefined)

// The chosen department is read here, on the server, so the first draw is the right screen (K09): the address first
// (a department row, a mail link), else the cookie the last choice left. "Bölüm değiştir" (bolum=sec) asks again.
export default async function HomePage({ searchParams }: { searchParams: Promise<Search> }) {
  const params = await searchParams
  const next = safeNextPath(typeof params.next === 'string' ? params.next : null)
  const user = await getSessionUser()
  if (user) redirect(next ?? '/dashboard')

  const department = asDepartment(params.department) ?? (params.bolum === 'sec' ? undefined : asDepartment((await cookies()).get(DEPARTMENT_COOKIE)?.value))
  return <PortalClient {...(next ? { next } : {})} {...(department ? { department } : {})} />
}
