'use client'

import { useSearchParams } from 'next/navigation'
import { portalHref, usePortalContext } from '@/components/app-shell/portal-context'
import { RecordContainer } from '@/components/design-system'
import { useEntityRecord } from '@/components/entity/entity-records'
import { useRecordNavigationSession, useRecordReturn } from '@/components/entity/record-navigation-context'
import { parsePeek } from '@/components/entity/peek-address'

export function PersonnelRecordPage({ id }: { id: string }) {
  const { user, department } = usePortalContext()
  const backHref = portalHref('/people', user, department)
  const navigation = useRecordNavigationSession()
  const returnTo = useRecordReturn()
  const previewOpen = !!parsePeek(useSearchParams().get('peek'))
  // The page underneath a preview still owns its Personel back link.
  const onBack = navigation ? () => navigation.close(backHref, !previewOpen) : undefined
  const record = useEntityRecord({ kind: 'person', id }, { personId: id, backHref, onBack })

  return (
    <RecordContainer mode="page" backHref={backHref} backLabel="Personel" onClose={onBack} pageCrumb={record.title ?? ''} recordKey={returnTo?.href === backHref && record.title ? id : undefined}>
      <div className="max-w-(--read-w)">{record.body}</div>
    </RecordContainer>
  )
}
