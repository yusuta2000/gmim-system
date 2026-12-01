import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { academicTerm } from '@/app/academic-term'
import PortalClient from '@/app/portal-client'
import { asDepartment, DEPARTMENT_COOKIE, departmentIn } from '@/app/portal-department'
import { getSessionUser } from '@/lib/auth/session'
import { safeNextPath } from '@/lib/next-path'

type Search = { next?: string | string[]; department?: string | string[]; bolum?: string | string[] }

// The chosen department is read here, on the server, so the first draw is the right screen (K09). Order: the address
// (a department row), the department a mail link carries inside `next`, then the cookie the last choice left.
// "Bölüm değiştir" (bolum=sec) asks again and ignores all but the address.
export default async function HomePage({ searchParams }: { searchParams: Promise<Search> }) {
  const params = await searchParams
  const next = safeNextPath(typeof params.next === 'string' ? params.next : null)
  const user = await getSessionUser()
  if (user) redirect(next ?? '/dashboard')

  const choosing = params.bolum === 'sec'
  const department = asDepartment(params.department)
    ?? (choosing ? undefined : departmentIn(next) ?? asDepartment((await cookies()).get(DEPARTMENT_COOKIE)?.value))
  return <PortalClient term={academicTerm(new Date())} {...(next ? { next } : {})} {...(department ? { department } : {})} {...(choosing && !department ? { choosing } : {})} />
}
