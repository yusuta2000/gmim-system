'use client'

import { useState } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import { usePortalContext } from '@/components/app-shell/portal-context'
import { getNavigationItems, getPhoneTabs, isCurrentPath } from '@/components/navigation/nav-config'
import { useEntityRecord } from '@/components/entity/entity-records'
import { parsePeek, peekHref, type Peek } from '@/components/entity/peek-address'
import { RecordNavigation } from '@/components/entity/record-navigation'

// The Peek of the whole portal (spec C6): the shell puts every page inside this. `?peek=<kind>:<id>` in the address
// opens that record. On a desktop mouse it is the panel beside the page (a landmark next to <main>); on a phone it is
// the page itself, with a back link to the list. Until the pointer is known neither shape is drawn (C5b), so a desktop
// link never flashes the phone page.
export function PeekHost({ children }: { children: React.ReactNode }) {
  const { user } = usePortalContext()
  const pathname = usePathname()
  const search = useSearchParams().toString()
  const peek = parsePeek(new URLSearchParams(search).get('peek'))
  const closeHref = peekHref(pathname, search, null)

  // The closing panel keeps drawing the record it showed until its exit ends.
  const [shown, setShown] = useState<Peek | null>(peek)
  if (peek && (peek.kind !== shown?.kind || peek.id !== shown.id)) setShown(peek)
  const record = useEntityRecord(shown)
  const list = peek ? [...getNavigationItems(user), ...getPhoneTabs(user)].find((item) => isCurrentPath(pathname, item.href)) : undefined

  return (
    <RecordNavigation
      list={children}
      open={!!peek}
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
