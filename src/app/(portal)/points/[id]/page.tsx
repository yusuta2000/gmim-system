import { Suspense } from 'react'
import { PersonRecordPage } from '@/features/points/components/person-record-page'

// A person's own address: the points table, linked names and notifications open it (spec D7).
export default async function PersonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <Suspense><PersonRecordPage id={id} /></Suspense>
}
