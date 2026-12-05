import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { getSessionUser } from '@/lib/auth/session'
import { PersonnelRecordPage } from '@/features/people/components/personnel-record-page'

export default async function PersonPage({ params }: { params: Promise<{ id: string }> }) {
  // Every reader opens a person's one record address (ADR-0028); the summary endpoint decides what they see.
  const user = await getSessionUser()
  if (!user) redirect('/')
  const { id } = await params
  return <Suspense><PersonnelRecordPage id={id} /></Suspense>
}
