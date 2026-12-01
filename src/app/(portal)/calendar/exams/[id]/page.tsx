import { Suspense } from 'react'
import { ExamRecordPage } from '@/features/calendar/components/exam-record'

// An exam's own address: notifications, the calendar and linked names open it (spec D5b).
export default async function ExamPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <Suspense><ExamRecordPage id={id} /></Suspense>
}
