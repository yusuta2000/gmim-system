'use client'

import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { HoverPreview, useDesktopPointer } from '@/components/design-system'
import { useOptionalPortalContext } from '@/components/app-shell/portal-context'
import { EntityPreview } from '@/components/entity/entity-records'
import { isPeekKind, peekHref } from '@/components/entity/peek-address'
import { isPrimaryLink, useRecordNavigationSession } from '@/components/entity/record-navigation-context'
import { recordHref, type RecordKind } from '@/lib/record-links'

export type EntityLinkProps = { kind: RecordKind; id: string; children: React.ReactNode }

// A linked name (ADR-0006 item 6, brief §2): ink text, underlined on hover. The address is the record's own
// (record-links), so a new tab or a phone goes there. A desktop mouse opens a task or an exam in the Peek beside the page
// instead and keeps the page where it is, and resting on the name shows the preview card. Announcements have no Peek;
// a person has none either (ADR-0028): their name is a step to the one record page, which names this screen on its way back.
export function EntityLink({ kind, id, children }: EntityLinkProps) {
  const portal = useOptionalPortalContext()
  const router = useRouter()
  const pathname = usePathname()
  const search = useSearchParams().toString()
  const desktop = useDesktopPointer()
  const navigation = useRecordNavigationSession()
  const href = recordHref(kind, id, portal?.user.role === 'dekan' ? portal.department : undefined)
  const peek = isPeekKind(kind) ? { kind, id } : null
  const panel = peek && kind !== 'person' ? peek : null
  const focusKey = `entity:${kind}:${id}`

  const open = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (!isPrimaryLink(event)) return
    const selected = new URLSearchParams(search).has('peek')
    // Onaylar has no Peek (a queue, ADR-0024): a name there opens its record page, and Back returns to the notification.
    const queue = pathname === '/management/approvals'
    if (!desktop || !panel || queue) {
      if (navigation?.open(href, 'open', focusKey)) event.preventDefault()
      return
    }
    event.preventDefault()
    const previewHref = peekHref(pathname, search, panel)
    if (navigation?.open(previewHref, selected ? 'replace' : 'open', focusKey)) return
    if (selected) router.replace(previewHref, { scroll: false })
    else router.push(previewHref, { scroll: false })
  }

  const link = (
    <Link
      href={href}
      onClick={open}
      data-record-focus={focusKey}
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
