'use client'

import { Suspense } from 'react'
import { useRouter } from 'next/navigation'
import { RecordContainer, useDesktopPointer } from '@/components/design-system'
import { portalHref, usePortalContext } from '@/components/app-shell/portal-context'
import { useEntityRecord } from '@/components/entity/entity-records'
import { PointsScreen } from '@/features/points/components/points-screen'

// A person's own address (spec D7). Desktop mouse: the points table with the record in the panel beside it. Phone and
// tablet: the record is the whole page, back to the table. The record is the Peek's (entity-records): GET
// /api/people/[id]/summary decides what this reader sees (ADR-0002).
export function PersonRecordPage({ id }: { id: string }) {
  const { user, department } = usePortalContext()
  const router = useRouter()
  const desktop = useDesktopPointer()
  const record = useEntityRecord({ kind: 'person', id })
  const listHref = portalHref('/points', user, department)
  if (desktop === null) return <div data-part="record-placeholder" aria-busy="true" className="min-h-[50dvh]" />
  if (desktop) {
    return (
      <>
        <Suspense><PointsScreen /></Suspense>
        <RecordContainer mode="panel" title={record.title} recordKey={`${id}:${record.title ? 'ready' : 'loading'}`} onClose={() => router.push(listHref, { scroll: false })}>
          {record.body}
        </RecordContainer>
      </>
    )
  }
  return (
    <RecordContainer mode="page" backHref={listHref} backLabel="Puan Tablosu">
      {/* The page keeps its name as the one h1; the person's name is the h2 under it, as in the Peek. */}
      <h1 className="sr-only">Puan Tablosu</h1>
      {record.body}
    </RecordContainer>
  )
}
