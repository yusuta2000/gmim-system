'use client'

import { useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { RecordContainer, useDesktopPointer } from '@/components/design-system'
import { usePortalContext } from '@/components/app-shell/portal-context'
import { getNavigationItems, getPhoneTabs, isCurrentPath } from '@/components/navigation/nav-config'
import { useEntityRecord } from '@/components/entity/entity-records'
import { parsePeek, peekHref, type Peek } from '@/components/entity/peek-address'

// The Peek of the whole portal (spec C6): the shell puts every page inside this. `?peek=<kind>:<id>` in the address
// opens that record. On a desktop mouse it is the panel beside the page (a landmark next to <main>); on a phone it is
// the page itself, with a back link to the list. Until the pointer is known neither shape is drawn (C5b), so a desktop
// link never flashes the phone page.
export function PeekHost({ children }: { children: React.ReactNode }) {
  const { user } = usePortalContext()
  const router = useRouter()
  const pathname = usePathname()
  const search = useSearchParams().toString()
  const desktop = useDesktopPointer()
  const peek = parsePeek(new URLSearchParams(search).get('peek'))
  const closeHref = peekHref(pathname, search, null)

  // The closing panel keeps drawing the record it showed until its exit ends.
  const [shown, setShown] = useState<Peek | null>(peek)
  if (peek && (peek.kind !== shown?.kind || peek.id !== shown.id)) setShown(peek)
  const record = useEntityRecord(shown)

  if (peek && desktop === null) return <div data-part="record-placeholder" aria-busy="true" className="min-h-[50dvh]" />
  if (peek && desktop === false) {
    const list = [...getNavigationItems(user), ...getPhoneTabs(user)].find((item) => isCurrentPath(pathname, item.href))
    return (
      <RecordContainer mode="page" backHref={closeHref} backLabel={list?.label ?? 'Geri'} footer={record.footer}>
        {/* The page keeps its name as the one h1; the record's title is the h2 under it, as in the panel. */}
        <h1 className="sr-only">{list?.label ?? 'Kayıt'}</h1>
        {record.body}
      </RecordContainer>
    )
  }

  return (
    <>
      {children}
      {desktop && shown && (
        <RecordContainer
          mode="panel"
          title={record.title}
          open={!!peek}
          // Focus moves to the record's heading when it arrives, and again when another record opens.
          recordKey={`${shown.kind}:${shown.id}:${record.title ? 'ready' : 'loading'}`}
          onClose={() => router.push(closeHref, { scroll: false })}
          footer={record.footer}
        >
          {record.body}
        </RecordContainer>
      )}
    </>
  )
}
