'use client'

import { useRef } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import { X } from 'lucide-react'
import { portalHref, usePortalContext } from '@/components/app-shell/portal-context'
import { ownScreenHref } from '@/components/entity/record-opening'
import { BackLink, RecordContainer, RecordHeadClose, recordHeadButton } from '@/components/design-system'
import { usePersonnelPane } from '@/features/people/components/personnel-pane'
import { useEntityRecord } from '@/components/entity/entity-records'
import { useRecordNavigationSession, useRecordReturn, useRecordSourceLabel } from '@/components/entity/record-navigation-context'
import { openRecordOf, openRecordHref } from '@/components/entity/open-record-address'
import { useRecordStackStep, useStackStepDuties } from '@/components/entity/record-stack-step'
import { linkDepartment, POINTS_PATH } from '@/lib/record-links'

// The person a screen has selected (its address path): Personel's (/people/<id>) and the Görevlendirme sırası's
// (/points/<id>, E3.5 bilet 13). Beside the screen's list (the pane) or as the page under it; a record opened from the
// person is a step of a stack over it (ADR-0029 madde 3). The Sıra's pane closes back to the full list (madde 2):
// its close button stands in the name's row, Esc does the same.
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
  // The Sıra's pane closes to the full list: back in history when the list opened it, in place otherwise (a reload, a
  // shared link, another screen). Esc closes it too, and a screen reader hears which person the pane holds.
  const fromScreen = returnTo?.href.split('?')[0] === POINTS_PATH
  const close = () => navigation?.close(screen.address, fromScreen)
  const closes = sira && pane && !step
  const view = useRef<HTMLDivElement>(null)
  useStackStepDuties(closes ? { kind: 'person', id } : null, record.title, close, () => view.current)
  useRecordSourceLabel(step || closes ? undefined : record.title)
  if (step) return step.view(pane ? 'pane' : 'page')
  // Beside the list the record has no page frame; opened from another screen it still names the way back.
  if (pane) {
    const fromElsewhere = returnTo && returnTo.href.split('?')[0] !== screen.address.split('?')[0] ? returnTo : undefined
    const closeButton = closes && (
      <button type="button" aria-label="Paneli kapat (Esc)" onClick={close} className={recordHeadButton}>
        <X aria-hidden="true" className="size-[18px]" strokeWidth={1.75} />
      </button>
    )
    return (
      <div ref={view} className="flex flex-col gap-4">
        {(fromElsewhere || (closeButton && !record.title)) && (
          <div className="flex min-w-0 items-center gap-2">
            <span className="flex min-w-0 flex-1">{fromElsewhere && <BackLink href={fromElsewhere.href} label={fromElsewhere.label} onClick={fromElsewhere.onClick} />}</span>
            {/* Until the person has arrived (loading, an error) the close button keeps a row of its own. */}
            {!record.title && closeButton}
          </div>
        )}
        <RecordHeadClose value={record.title ? closeButton : null}>{record.body}</RecordHeadClose>
      </div>
    )
  }
  return (
    <RecordContainer mode="page" backHref={returnTo?.href ?? screen.address} backLabel={returnTo?.label ?? screen.label} onClose={onBack} pageCrumb={record.title ?? ''} recordKey={record.title ? id : undefined}>
      <div className="max-w-(--read-w)">{record.body}</div>
    </RecordContainer>
  )
}
