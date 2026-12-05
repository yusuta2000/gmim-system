'use client'

import { Suspense } from 'react'
import { portalHref, usePortalContext } from '@/components/app-shell/portal-context'
import { useEntityRecord } from '@/components/entity/entity-records'
import { RecordNavigation } from '@/components/entity/record-navigation'
import { PointsScreen } from '@/features/points/components/points-screen'

// A person's own address (spec D7). Desktop mouse: the points table with the record in the panel beside it. Phone and
// tablet: the record is the whole page, back to the table. The record is the Peek's (entity-records): GET
// /api/people/[id]/summary decides what this reader sees (ADR-0002).
export function PersonRecordPage({ id }: { id: string }) {
  const { user, department } = usePortalContext()
  const record = useEntityRecord({ kind: 'person', id })
  return (
    <RecordNavigation
      list={<Suspense><PointsScreen /></Suspense>}
      backHref={portalHref('/points', user, department)}
      backLabel="Görevlendirme sırası"
      pageTitle="Görevlendirme sırası"
      title={record.title}
      recordKey={`${id}:${record.title ? 'ready' : 'loading'}`}
    >
      {record.body}
    </RecordNavigation>
  )
}
