'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { usePortalContext } from '@/components/app-shell/portal-context'
import { getNavigationItems, getPhoneTabs, isCurrentPath } from '@/components/navigation/nav-config'
import { useEntityRecord } from '@/components/entity/entity-records'
import { parsePeek, peekHref, type Peek } from '@/components/entity/peek-address'
import { RecordNavigation } from '@/components/entity/record-navigation'
import { personnelRecordId } from '@/lib/record-links'

// The Peek of the whole portal (spec C6): the shell puts every page inside this. `?peek=<kind>:<id>` in the address
// opens that record. On a desktop mouse it is the panel beside the page (a landmark next to <main>); on a phone it is
// the page itself, with a back link to the list. Until the pointer is known neither shape is drawn (C5b), so a desktop
// link never flashes the phone page.
export function PeekHost({ children }: { children: React.ReactNode }) {
  const { user } = usePortalContext()
  const router = useRouter()
  const pathname = usePathname()
  const search = useSearchParams().toString()
  const peek = parsePeek(new URLSearchParams(search).get('peek'))
  const closeHref = peekHref(pathname, search, null)
  const personId = personnelRecordId(pathname)
  const relatedOpen = !!personId && peek?.kind === 'task'
  const open = !!peek
  const prior = useRef<{ href: string; open: boolean; profileBehind: boolean } | null>(null)
  // Profile links push the first preview, then replace the selected record inside that same history entry.
  useEffect(() => {
    const last = prior.current
    const profileBehind = open && last?.href === closeHref && (!last.open || last.profileBehind)
    prior.current = { href: closeHref, open, profileBehind }
  }, [closeHref, open])

  function closeRelated() {
    if (prior.current?.profileBehind) router.back()
    else router.replace(closeHref, { scroll: false })
  }

  // The closing panel keeps drawing the record it showed until its exit ends.
  const [shown, setShown] = useState<Peek | null>(peek)
  if (peek && (peek.kind !== shown?.kind || peek.id !== shown.id)) setShown(peek)
  const personTask = personId !== undefined && shown?.kind === 'task'
  const record = useEntityRecord(shown, personTask ? { personId, backHref: closeHref, onBack: closeRelated } : undefined)
  const list = peek ? [...getNavigationItems(user), ...getPhoneTabs(user)].find((item) => isCurrentPath(pathname, item.href)) : undefined

  return (
    <RecordNavigation
      list={children}
      open={open}
      phoneSheet={personTask}
      onClose={relatedOpen ? closeRelated : undefined}
      returnFocusHref={personTask ? peekHref(pathname, search, shown) : undefined}
      backHref={closeHref}
      backLabel={list?.label ?? 'Geri'}
      pageTitle={list?.label ?? 'Kayıt'}
      title={record.title}
      recordKey={shown ? `${shown.kind}:${shown.id}:${record.title ? 'ready' : 'loading'}` : undefined}
      footer={record.footer}
    >
      {record.body}
    </RecordNavigation>
  )
}
