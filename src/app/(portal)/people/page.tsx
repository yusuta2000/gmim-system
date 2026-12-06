import { redirect } from 'next/navigation'
import { parseOpenRecord } from '@/components/entity/open-record-address'
import { getSessionUser } from '@/lib/auth/session'
import { asDepartment, personnelRecordHref } from '@/lib/record-links'

type PeopleQuery = { peek?: string | string[]; department?: string | string[] }

export default async function PeoplePage({ searchParams }: { searchParams?: Promise<PeopleQuery> } = {}) {
  const user = await getSessionUser()
  if (!user || user.role === 'user') redirect('/tasks')
  const query = await searchParams
  const peek = parseOpenRecord(typeof query?.peek === 'string' ? query.peek : null)
  if (peek?.kind === 'person') {
    const department = typeof query?.department === 'string' ? asDepartment(query.department) : undefined
    redirect(personnelRecordHref(peek.id, user.role === 'dekan' ? department ?? user.department : undefined))
  }
  // The list is the layout's (people/layout.tsx); this address only selects no one.
  return null
}
