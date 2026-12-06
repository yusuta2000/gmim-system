'use client'

import { useState } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import { usePortalContext } from '@/components/app-shell/portal-context'
import { getNavigationItems, getPhoneTabs, isCurrentPath } from '@/components/navigation/nav-config'
import { useEntityRecord } from '@/components/entity/entity-records'
import { openRecordOf, openRecordHref, type OpenRecord } from '@/components/entity/open-record-address'
import { RecordNavigation, useScreenOpening } from '@/components/entity/record-navigation'
import { OwnScreenLink, useStackStepDuties } from '@/components/entity/record-stack-step'
import { RecordNavigationSession, RecordStepScope, useRecordNavigationSession } from '@/components/entity/record-navigation-context'
import { stackStartOf, screenTypeOf } from '@/components/entity/record-opening'
import { personnelRecordId, recordOfHref } from '@/lib/record-links'

export function OpenRecordHost({ children }: { children: React.ReactNode }) {
  const navigation = useRecordNavigationSession()
  const content = <PortalOpenRecord>{children}</PortalOpenRecord>
  return navigation ? content : <RecordNavigationSession>{content}</RecordNavigationSession>
}

// The address selects the open record (`acik`). Its display mode and return are shared with the other record surfaces.
function PortalOpenRecord({ children }: { children: React.ReactNode }) {
  const { user } = usePortalContext()
  const navigation = useRecordNavigationSession()
  const pathname = usePathname()
  const search = useSearchParams().toString()
  // How a record opens here (ADR-0029 madde 2). Onaylar and Personel open it in their own pane over their selection, a
  // step of a stack (madde 3), never in this container. The Sıra's open record is its selection: drawn here, in the
  // screen's pane (useOpenRecordPane).
  const screen = screenTypeOf(pathname)
  const opening = useScreenOpening()
  const ownPane = stackStartOf(screen) === 'selection'
  const opened = ownPane ? null : openRecordOf(search)
  const closeHref = openRecordHref(pathname, search, null)
  const personId = personnelRecordId(pathname)
  const open = !!opened
  const close = () => navigation?.close(closeHref)

  // Keep the outgoing record visible until the panel finishes closing.
  const [shown, setShown] = useState<OpenRecord | null>(opened)
  if (opened && (opened.kind !== shown?.kind || opened.id !== shown.id)) setShown(opened)
  const related = !!personId && shown?.kind === 'task'
  // Madde 3 and 9: a record pressed in the open record is a step over it in the same container (record-opening).
  const stack = stackStartOf(screen) === 'record'
  const record = useEntityRecord(shown, related
    ? { personId, backHref: closeHref, onBack: close }
    : undefined, { href: navigation?.origin?.href ?? closeHref, onClose: close, stacked: stack })
  const [originPath, originSearch = ''] = navigation?.origin?.href.split('?') ?? []
  // The step under: a record open over the screen (`acik`), or the record that is the screen's own page (a task's Peek in
  // Görevler until E4, madde 9).
  const stepBack = stack && opened && navigation?.origin && originPath === pathname && (openRecordOf(originSearch) || recordOfHref(originPath)) ? navigation.origin : undefined
  const list = opened ? [...getNavigationItems(user), ...getPhoneTabs(user)].find((item) => isCurrentPath(pathname, item.href)) : undefined
  // Esc closes one step on the page and in the Sıra's pane (madde 3). In the panel its own Escape does the same; whichever
  // hears it first marks it handled, so one Escape is one step.
  useStackStepDuties(stack ? opened : null, record.title, close, () => document.querySelector<HTMLElement>('[data-part="record-page"], [data-part="record-panel"], [data-part="open-record-pane"]'))
  const body = stack && shown ? (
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
