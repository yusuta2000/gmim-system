'use client'

import { useState } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import { usePortalContext } from '@/components/app-shell/portal-context'
import { getNavigationItems, getPhoneTabs, isCurrentPath } from '@/components/navigation/nav-config'
import { useEntityRecord } from '@/components/entity/entity-records'
import { openRecordOf, peekHref, type Peek } from '@/components/entity/peek-address'
import { RecordNavigation } from '@/components/entity/record-navigation'
import { RecordNavigationSession, useRecordNavigationSession } from '@/components/entity/record-navigation-context'
import { openingFor, screenTypeOf } from '@/components/entity/record-opening'
import { useQueueSplit } from '@/components/design-system'
import { personnelRecordId } from '@/lib/record-links'

const QUEUE_PATH = '/management/approvals'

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
  // Onaylar and a manager's Personel open a record in their own pane, a step of a chain (ADR-0029 madde 3), never in a Peek.
  const ownPane = pathname === QUEUE_PATH || (screenTypeOf(pathname) === 'rehber' && user.role !== 'user')
  const peek = ownPane ? null : openRecordOf(search)
  const closeHref = peekHref(pathname, search, null)
  const personId = personnelRecordId(pathname)
  const open = !!peek
  const close = () => navigation?.close(closeHref)

  // Keep the outgoing record visible until the panel finishes closing.
  const [shown, setShown] = useState<Peek | null>(peek)
  if (peek && (peek.kind !== shown?.kind || peek.id !== shown.id)) setShown(peek)
  const related = !!personId && shown?.kind === 'task'
  const record = useEntityRecord(shown, related
    ? { personId, backHref: closeHref, onBack: close }
    : undefined, { href: navigation?.origin?.href ?? closeHref, onClose: close })
  // The Görevlendirme sırası holds its record beside the list from the side-by-side threshold (ADR-0029 madde 2); the
  // other screens keep today's Peek until their own tickets.
  const split = useQueueSplit()
  const sira = screenTypeOf(pathname) === 'sira'
  const opening = sira ? (split === null ? null : openingFor('sira', split)) : undefined
  const list = peek ? [...getNavigationItems(user), ...getPhoneTabs(user)].find((item) => isCurrentPath(pathname, item.href)) : undefined
  // A list screen and Ayarlar open a record as the whole page, on a wide window too (ADR-0029 madde 2). For a person
  // only for now: a task or an exam there still opens beside it until bilet 06.
  const page = shown?.kind === 'person' && openingFor(screenTypeOf(pathname), true) === 'sayfa'

  return (
    <RecordNavigation
      list={children}
      open={open}
      tracked
      page={page}
      phoneSheet={related}
      backHref={closeHref}
      backLabel={list?.label ?? 'Geri'}
      title={record.title}
      pageTitle={list?.label ?? 'Kayıt'}
      recordKey={shown ? `${shown.kind}:${shown.id}:${record.title ? 'ready' : 'loading'}` : undefined}
      footer={record.footer}
      opening={opening}
    >
      {record.body}
    </RecordNavigation>
  )
}
