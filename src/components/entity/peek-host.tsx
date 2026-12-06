'use client'

import { useState } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import { usePortalContext } from '@/components/app-shell/portal-context'
import { getNavigationItems, getPhoneTabs, isCurrentPath } from '@/components/navigation/nav-config'
import { useEntityRecord } from '@/components/entity/entity-records'
import { openRecordOf, peekHref, type Peek } from '@/components/entity/peek-address'
import { RecordNavigation, useScreenOpening } from '@/components/entity/record-navigation'
import { OwnScreenLink, recordNouns, useRecordAnnouncement, useStepEscape } from '@/components/entity/record-chain-step'
import { RecordNavigationSession, RecordStepScope, useRecordNavigationSession, useRecordSourceLabel } from '@/components/entity/record-navigation-context'
import { chainsInRecord, openingFor, screenTypeOf } from '@/components/entity/record-opening'
import { personnelRecordId } from '@/lib/record-links'

export function PeekHost({ children }: { children: React.ReactNode }) {
  const navigation = useRecordNavigationSession()
  const content = <PortalPeek>{children}</PortalPeek>
  return navigation ? content : <RecordNavigationSession>{content}</RecordNavigationSession>
}

// The address selects the Peek. Its display mode and return are shared with the other record surfaces.
function PortalPeek({ children }: { children: React.ReactNode }) {
  const { user } = usePortalContext()
  const navigation = useRecordNavigationSession()
  const pathname = usePathname()
  const search = useSearchParams().toString()
  // How a record opens here (ADR-0029 madde 2). Onaylar and Personel open it in their own pane (bolme), a step of a
  // chain (madde 3), never in this container.
  const screen = screenTypeOf(pathname)
  const opening = useScreenOpening()
  const ownPane = openingFor(screen, true) === 'bolme'
  const peek = ownPane ? null : openRecordOf(search)
  const closeHref = peekHref(pathname, search, null)
  const personId = personnelRecordId(pathname)
  const open = !!peek
  const close = () => navigation?.close(closeHref)

  // Keep the outgoing record visible until the panel finishes closing.
  const [shown, setShown] = useState<Peek | null>(peek)
  if (peek && (peek.kind !== shown?.kind || peek.id !== shown.id)) setShown(peek)
  const related = !!personId && shown?.kind === 'task'
  // Madde 3 and 9: a record pressed in the open record is a step over it in the same container (record-opening).
  const chain = chainsInRecord(screen)
  const record = useEntityRecord(shown, related
    ? { personId, backHref: closeHref, onBack: close }
    : undefined, { href: navigation?.origin?.href ?? closeHref, onClose: close, chained: chain })
  // A record opened from this one goes back by its name; the screen reader hears which record the container holds.
  useRecordSourceLabel(chain && peek ? record.title : undefined)
  useRecordAnnouncement(chain && peek ? recordNouns[peek.kind] : '', record.title)
  const [originPath, originSearch = ''] = navigation?.origin?.href.split('?') ?? []
  const stepBack = chain && peek && navigation?.origin && originPath === pathname && openRecordOf(originSearch) ? navigation.origin : undefined
  const list = peek ? [...getNavigationItems(user), ...getPhoneTabs(user)].find((item) => isCurrentPath(pathname, item.href)) : undefined
  // Esc closes one step on the page as in a pane (madde 3). In the panel and the side container their own Escape does the
  // same; whichever hears it first marks it handled, so one Escape is one step.
  useStepEscape(chain && !!peek, close, () => document.querySelector<HTMLElement>('[data-part="record-page"], [data-part="record-panel"]'))
  const body = chain && shown ? (
    <RecordStepScope>
      <div className="flex flex-col gap-6">
        {record.body}
        {record.title && <div className="flex"><OwnScreenLink record={shown} /></div>}
      </div>
    </RecordStepScope>
  ) : record.body

  return (
    <RecordNavigation
      list={children}
      open={open}
      tracked
      phoneSheet={related}
      backHref={closeHref}
      backLabel={list?.label ?? 'Geri'}
      title={record.title}
      pageTitle={list?.label ?? 'Kayıt'}
      recordKey={shown ? `${shown.kind}:${shown.id}:${record.title ? 'ready' : 'loading'}` : undefined}
      footer={record.footer}
      opening={opening}
      stepBack={stepBack && { href: stepBack.href, label: stepBack.label }}
    >
      {body}
    </RecordNavigation>
  )
}
