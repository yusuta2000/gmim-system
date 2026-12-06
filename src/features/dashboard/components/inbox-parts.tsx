'use client'

import { useState } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import { EmptyLine, Row, SectionLabel } from '@/components/design-system'
import { openRecordOf, openRecordHref } from '@/components/entity/open-record-address'
import { useRecordLink } from '@/components/entity/record-navigation-context'
import type { InboxUpdate } from '@/features/dashboard/types'
import { formatDateTime, formatPoints, type Perspective } from '@/lib/format'

// The answered job leaves at once and the next one fades into its place (choreograph D1): the notice says what
// happened, so the card only has to arrive. Nothing animates on the first draw of the page.
export function useArrived(key: string) {
  const [first] = useState(key)
  return key !== first
}

// The page's sections are separated by space, not lines: 32 px on a phone, 40 on desktop (brief §9.2).
export const sectionGap = 'mt-8 lg:mt-10'

export function RecentUpdates({ updates, perspective }: { updates: InboxUpdate[]; perspective: Perspective }) {
  const pathname = usePathname()
  const params = useSearchParams()
  const search = params.toString()
  const replace = !!openRecordOf(params.toString())
  const recordLink = useRecordLink()
  return (
    <section className={sectionGap}>
      <SectionLabel>Son güncellemeler</SectionLabel>
      {updates.length === 0 ? (
        <EmptyLine text="Henüz sonuçlanan görev yok." />
      ) : (
        <ul aria-label="Son güncellemeler" className="any-pointer-coarse:[&_a>span]:min-h-11">
          {updates.map((update) => {
            const when = formatDateTime(update.updatedAt, 'relative')
            const { href, ...linkProps } = recordLink(openRecordHref(pathname, search, { kind: 'task', id: update.id }), `inbox:update:${update.id}`, { mode: replace ? 'replace' : 'open' })
            return (
              <Row
                key={update.id}
                title={update.description}
                href={href}
                linkProps={linkProps}
                scroll={false}
                status={update.status}
                perspective={perspective}
                origin={update.origin}
                meta={perspective === 'manager' ? `${update.assistantName}, ${when}` : when}
                // A refused job adds no points, so it shows none.
                value={update.status === 'rejected' ? undefined : formatPoints(update.points)}
              />
            )
          })}
        </ul>
      )}
    </section>
  )
}
