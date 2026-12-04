import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { getSessionUser } from '@/lib/auth/session'
import { PersonnelRecordPage } from '@/features/people/components/personnel-record-page'

export default async function PersonPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser()
  if (!user || user.role === 'user') redirect('/tasks')
  const { id } = await params
  return <Suspense><PersonnelRecordPage id={id} /></Suspense>
}
