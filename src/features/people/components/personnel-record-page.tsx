'use client'

import { useSearchParams } from 'next/navigation'
import { portalHref, usePortalContext } from '@/components/app-shell/portal-context'
import { RecordContainer } from '@/components/design-system'
import { useEntityRecord } from '@/components/entity/entity-records'
import { useRecordNavigationSession, useRecordReturn, useRecordSourceLabel } from '@/components/entity/record-navigation-context'
import { parsePeek } from '@/components/entity/peek-address'

export function PersonnelRecordPage({ id }: { id: string }) {
  const { user, department } = usePortalContext()
  // Opened from nowhere (a new tab, mail, a bookmark): a manager goes back to Personel, an Ar.Gör to the Görevlendirme
  // sırası (ADR-0028). Opened from a screen, the way back names it (record navigation's origin).
  const manager = user.role !== 'user'
  const backHref = portalHref(manager ? '/people' : '/points', user, department)
  const backLabel = manager ? 'Personel' : 'Görevlendirme sırası'
  const navigation = useRecordNavigationSession()
  const returnTo = useRecordReturn()
  const previewOpen = !!parsePeek(useSearchParams().get('peek'))
  // The page underneath a preview still owns its Personel back link.
  const onBack = navigation ? () => navigation.close(backHref, !previewOpen) : undefined
  const record = useEntityRecord({ kind: 'person', id }, { personId: id, backHref, backLabel: manager ? 'Personele dön' : 'Görevlendirme sırasına dön', onBack })

  // A task or an exam opened from the record goes back by the person's name ("‹ Emre Aydın").
  useRecordSourceLabel(record.title)
  return (
    <RecordContainer mode="page" backHref={returnTo?.href ?? backHref} backLabel={returnTo?.label ?? backLabel} onClose={onBack} pageCrumb={record.title ?? ''} recordKey={record.title ? id : undefined}>
      <div className="max-w-(--read-w)">{record.body}</div>
    </RecordContainer>
  )
}
