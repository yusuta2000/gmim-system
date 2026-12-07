'use client'

import { usePathname, useSearchParams } from 'next/navigation'
import { portalHref, usePortalContext } from '@/components/app-shell/portal-context'
import { ownScreenHref } from '@/components/entity/record-opening'
import { BackLink, RecordContainer } from '@/components/design-system'
import { usePersonnelPane } from '@/features/people/components/personnel-pane'
import { useEntityRecord } from '@/components/entity/entity-records'
import { useRecordNavigationSession, useRecordReturn, useRecordSourceLabel } from '@/components/entity/record-navigation-context'
import { openRecordOf, openRecordHref } from '@/components/entity/open-record-address'
import { recordNouns, useRecordAnnouncement, useRecordStackStep } from '@/components/entity/record-stack-step'
import { linkDepartment, POINTS_PATH } from '@/lib/record-links'

// The person a screen has selected (its address path): Personel's (/people/<id>) and the Görevlendirme sırası's
// (/points/<id>, E3.5 bilet 13). Beside the screen's list (the pane) or as the page under it; a record opened from the
// person is a step of a stack over it (ADR-0029 madde 3).
export function PersonnelRecordPage({ id }: { id: string }) {
  const { user, department } = usePortalContext()
  const pane = usePersonnelPane()
  const pathname = usePathname()
  const search = useSearchParams().toString()
  const sira = pathname.startsWith(`${POINTS_PATH}/`)
  // The screen the person is selected in. Opened from nowhere (a new tab, mail, a bookmark) it is the way back; opened
  // from another screen, the way back names that one (record navigation's origin).
  const manager = user.role !== 'user'
  const screen = sira
    ? { address: portalHref(POINTS_PATH, user, department), label: 'Görevlendirme sırası', back: 'Görevlendirme sırasına dön' }
    : { address: ownScreenHref('person', user.role, linkDepartment(user, department)), label: manager ? 'Personel' : 'Görevlendirme sırası', back: manager ? 'Personele dön' : 'Görevlendirme sırasına dön' }
  const navigation = useRecordNavigationSession()
  const returnTo = useRecordReturn()
  const opened = openRecordOf(search)
  // The page underneath a preview still owns its back link.
  const onBack = navigation ? () => navigation.close(screen.address, !opened) : undefined
  const record = useEntityRecord({ kind: 'person', id }, { personId: id, backHref: screen.address, backLabel: screen.back, onBack, headingLevel: pane ? 2 : 1 })

  // A task or an exam opened from the record goes back by the person's name ("‹ Emre Aydın"), in the screen's own pane,
  // or as the page on a phone.
  const step = useRecordStackStep(opened, { href: openRecordHref(pathname, search, null), label: record.title ?? screen.label })
  useRecordSourceLabel(step ? undefined : record.title)
  useRecordAnnouncement(pane && sira && !step ? recordNouns.person : '', record.title)
  if (step) return step.view(pane ? 'pane' : 'page')
  if (pane) {
    const fromElsewhere = returnTo && returnTo.href.split('?')[0] !== screen.address.split('?')[0] ? returnTo : undefined
    return (
      <div className="flex flex-col gap-4">
        {fromElsewhere && <BackLink href={fromElsewhere.href} label={fromElsewhere.label} onClick={fromElsewhere.onClick} />}
        {record.body}
      </div>
    )
  }
  return (
    <RecordContainer mode="page" backHref={returnTo?.href ?? screen.address} backLabel={returnTo?.label ?? screen.label} onClose={onBack} pageCrumb={record.title ?? ''} recordKey={record.title ? id : undefined}>
      <div className="max-w-(--read-w)">{record.body}</div>
    </RecordContainer>
  )
}
