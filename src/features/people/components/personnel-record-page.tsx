'use client'

import { usePathname, useSearchParams } from 'next/navigation'
import { usePortalContext } from '@/components/app-shell/portal-context'
import { ownScreenHref } from '@/components/entity/record-opening'
import { BackLink, RecordContainer } from '@/components/design-system'
import { usePersonnelPane } from '@/features/people/components/personnel-pane'
import { useEntityRecord } from '@/components/entity/entity-records'
import { useRecordNavigationSession, useRecordReturn, useRecordSourceLabel } from '@/components/entity/record-navigation-context'
import { openRecordOf, openRecordHref } from '@/components/entity/open-record-address'
import { useRecordStackStep } from '@/components/entity/record-stack-step'
import { linkDepartment } from '@/lib/record-links'

export function PersonnelRecordPage({ id }: { id: string }) {
  const { user, department } = usePortalContext()
  const pane = usePersonnelPane()
  // Opened from nowhere (a new tab, mail, a bookmark): a manager goes back to Personel, an Ar.Gör to the Görevlendirme
  // sırası (ADR-0028). Opened from a screen, the way back names it (record navigation's origin).
  const manager = user.role !== 'user'
  const backHref = ownScreenHref('person', user.role, linkDepartment(user, department))
  const backLabel = manager ? 'Personel' : 'Görevlendirme sırası'
  const navigation = useRecordNavigationSession()
  const returnTo = useRecordReturn()
  const pathname = usePathname()
  const search = useSearchParams().toString()
  const opened = openRecordOf(search)
  const previewOpen = !!opened
  // The page underneath a preview still owns its Personel back link.
  const onBack = navigation ? () => navigation.close(backHref, !previewOpen) : undefined
  const record = useEntityRecord({ kind: 'person', id }, { personId: id, backHref, backLabel: manager ? 'Personele dön' : 'Görevlendirme sırasına dön', onBack, headingLevel: pane ? 2 : 1 })

  // A task or an exam opened from the record goes back by the person's name ("‹ Emre Aydın"). For a manager it opens in
  // Personel's own pane, or as the page on a phone, a step of a stack over the person (ADR-0029 madde 3).
  const step = useRecordStackStep(manager ? opened : null, { href: openRecordHref(pathname, search, null), label: record.title ?? backLabel })
  useRecordSourceLabel(step ? undefined : record.title)
  if (step) return step.view(pane ? 'pane' : 'page')
  // Beside Personel's list the record has no page frame; opened from another screen it still names the way back.
  if (pane) {
    const fromElsewhere = returnTo && returnTo.href.split('?')[0] !== '/people' ? returnTo : undefined
    return (
      <div className="flex flex-col gap-4">
        {fromElsewhere && <BackLink href={fromElsewhere.href} label={fromElsewhere.label} onClick={fromElsewhere.onClick} />}
        {record.body}
      </div>
    )
  }
  return (
    <RecordContainer mode="page" backHref={returnTo?.href ?? backHref} backLabel={returnTo?.label ?? backLabel} onClose={onBack} pageCrumb={record.title ?? ''} recordKey={record.title ? id : undefined}>
      <div className="max-w-(--read-w)">{record.body}</div>
    </RecordContainer>
  )
}
