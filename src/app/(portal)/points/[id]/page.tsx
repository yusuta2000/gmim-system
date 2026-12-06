import { Suspense } from 'react'
import { PersonnelRecordPage } from '@/features/people/components/personnel-record-page'

// The person selected in the Görevlendirme sırası (E3.5 bilet 13): the same person record as Personel's, beside the
// order or as the page under it. GET /api/people/[id]/summary decides what this reader sees (ADR-0002).
export default async function PointsPersonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <Suspense><PersonnelRecordPage id={id} /></Suspense>
}
