'use client'

import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { HoverPreview, useDesktopPointer } from '@/components/design-system'
import { useOptionalPortalContext } from '@/components/app-shell/portal-context'
import { EntityPreview } from '@/components/entity/entity-records'
import { isPeekKind, peekHref } from '@/components/entity/peek-address'
import { personnelRecordId, recordHref, type RecordKind } from '@/lib/record-links'

export type EntityLinkProps = { kind: RecordKind; id: string; children: React.ReactNode }

// A linked name (ADR-0006 item 6, brief §2): ink text, underlined on hover. The address is the record's own
// (record-links), so a new tab or a phone goes there. A desktop mouse opens the record in the Peek beside the page
// instead and keeps the page where it is, and resting on the name shows the preview card. Announcements have no Peek.
export function EntityLink({ kind, id, children }: EntityLinkProps) {
  const portal = useOptionalPortalContext()
  const router = useRouter()
  const pathname = usePathname()
  const search = useSearchParams().toString()
  const desktop = useDesktopPointer()
  const href = recordHref(kind, id, portal?.user.role === 'dekan' ? portal.department : undefined)
  const peek = isPeekKind(kind) ? { kind, id } : null

  const open = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (!desktop || !peek || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    const href = peekHref(pathname, search, peek)
    if (personnelRecordId(pathname) && new URLSearchParams(search).has('peek')) router.replace(href, { scroll: false })
    else router.push(href, { scroll: false })
  }

  const link = (
    <Link
      href={href}
      onClick={open}
      data-part="entity-link"
      // Inline in a sentence or a record row, the phone target still reaches 44 px without moving the text.
      className="text-ink underline-offset-3 hover:underline max-lg:-my-3 max-lg:inline-flex max-lg:min-h-11 max-lg:items-center"
    >
      {children}
    </Link>
  )
  if (!peek) return link
  return <HoverPreview trigger={link}><EntityPreview peek={peek} name={children} /></HoverPreview>
}
