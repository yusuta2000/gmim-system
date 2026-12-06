import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { getSessionUser } from '@/lib/auth/session'
import { PersonnelRecordPage } from '@/features/people/components/personnel-record-page'
import { ownRecordHref } from '@/components/entity/record-opening'

export default async function PersonPage({ params }: { params: Promise<{ id: string }> }) {
  // Every reader opens a person's one record address (ADR-0028); the summary endpoint decides what they see. An Ar.Gör
  // has no Personel: the person opens in the Görevlendirme sırası (ADR-0029 madde 4).
  const user = await getSessionUser()
  if (!user) redirect('/')
  const { id } = await params
  if (user.role === 'user') redirect(ownRecordHref('person', id, user.role))
  return <Suspense><PersonnelRecordPage id={id} /></Suspense>
}
