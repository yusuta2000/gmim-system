'use client'

import { portalHref, usePortalContext } from '@/components/app-shell/portal-context'
import { RecordContainer } from '@/components/design-system'
import { useEntityRecord } from '@/components/entity/entity-records'

export function PersonnelRecordPage({ id }: { id: string }) {
  const { user, department } = usePortalContext()
  const backHref = portalHref('/people', user, department)
  const record = useEntityRecord({ kind: 'person', id }, { personId: id, backHref })

  return (
    <RecordContainer mode="page" backHref={backHref} backLabel="Personel" pageCrumb={record.title ?? ''}>
      <div className="max-w-(--read-w)">{record.body}</div>
    </RecordContainer>
  )
}
