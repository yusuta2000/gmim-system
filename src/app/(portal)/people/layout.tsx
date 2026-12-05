import { Suspense, type ReactNode } from 'react'
import { getSessionUser } from '@/lib/auth/session'
import { PeopleScreen } from '@/features/people/components/people-screen'

// Personel's pages share this layout (E3, ADR-0028 madde 5): the directory's list stays mounted while the person in the
// address changes. An Ar.Gör has no Personel list; their person record is the page alone.
export default async function PeopleLayout({ children }: { children: ReactNode }) {
  const user = await getSessionUser()
  if (!user || user.role === 'user') return children
  return <Suspense><PeopleScreen>{children}</PeopleScreen></Suspense>
}
