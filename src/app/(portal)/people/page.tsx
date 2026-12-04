import { redirect } from 'next/navigation'
import { parsePeek } from '@/components/entity/peek-address'
import { getSessionUser } from '@/lib/auth/session'
import { PeopleScreen } from '@/features/people/components/people-screen'
import { asDepartment, personnelRecordHref } from '@/lib/record-links'

type PeopleQuery = { peek?: string | string[]; department?: string | string[] }

export default async function PeoplePage({ searchParams }: { searchParams?: Promise<PeopleQuery> } = {}) {
  const user = await getSessionUser()
  if (!user || user.role === 'user') redirect('/tasks')
  const query = await searchParams
  const peek = parsePeek(typeof query?.peek === 'string' ? query.peek : null)
  if (peek?.kind === 'person') {
    const department = typeof query?.department === 'string' ? asDepartment(query.department) : undefined
    redirect(personnelRecordHref(peek.id, user.role === 'dekan' ? department ?? user.department : undefined))
  }
  return <PeopleScreen />
}
