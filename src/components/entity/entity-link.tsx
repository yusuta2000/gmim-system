'use client'

import Link from 'next/link'
import { HoverPreview } from '@/components/design-system'
import { EntityPreview } from '@/components/entity/entity-records'
import { isOpenRecordKind } from '@/components/entity/open-record-address'
import { useRecordLink } from '@/components/entity/record-navigation-context'
import type { RecordKind } from '@/lib/record-links'

export type EntityLinkProps = { kind: RecordKind; id: string; children: React.ReactNode }

// A linked name (ADR-0006 item 6, brief §2): ink text, underlined on hover. The record opens in the screen it is pressed
// on (ADR-0029): beside it or as the page under the same menu, and every way back returns here. Resting on the name
// shows the preview card. An announcement still goes to its own record page; so does a person pressed in Personel or
// the Görevlendirme sırası (record-opening.ts).
export function EntityLink({ kind, id, children }: EntityLinkProps) {
  const focusKey = `entity:${kind}:${id}`
  const { href, ...link } = useRecordLink()({ kind, id }, focusKey)
  const entity = isOpenRecordKind(kind) ? { kind, id } : null

  const anchor = (
    <Link
      href={href}
      scroll={false}
      {...link}
      data-part="entity-link"
      // Inline in a sentence or a record row, the phone target still reaches 44 px without moving the text.
      className="text-ink underline-offset-3 hover:underline max-lg:-my-3 max-lg:inline-flex max-lg:min-h-11 max-lg:items-center"
    >
      {children}
    </Link>
  )
  if (!entity) return anchor
  return <HoverPreview trigger={anchor}><EntityPreview entity={entity} name={children} /></HoverPreview>
}
