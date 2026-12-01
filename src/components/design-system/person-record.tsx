import { Fragment } from 'react'
import { EmptyLine } from '@/components/design-system/empty-line'
import { Row, type RowProps } from '@/components/design-system/row'
import { SectionLabel } from '@/components/design-system/section-label'
import { formatPoints, roleLabel } from '@/lib/format'

export type PersonBreakdownRow = { label: string; count: number; points: number }
export type PersonTaskRow = Pick<RowProps, 'title' | 'href' | 'meta' | 'value' | 'status' | 'perspective' | 'origin'>
export type PersonContactRow = { label: string; value: string }

export type PersonRecordProps = {
  name: string
  // The role as words (roleLabel); an Ar.Gör.'s role is not written.
  role?: string
  // No points: the reader may know only the name (the Dekan to an Ar.Gör.). No rank: the person is not in the order.
  points?: number
  rank?: number | null
  total?: number
  // Each section is drawn only when its data is given: what a viewer may see is decided by the API (ADR-0002),
  // never by this part. An empty array draws the section with one muted line.
  // Hidden data is passed as undefined, never []; the props come only from fields the API returned to this viewer.
  breakdown?: PersonBreakdownRow[]
  recentTasks?: PersonTaskRow[]
  upcomingSupervisions?: PersonTaskRow[]
  contact?: PersonContactRow[]
}

const plainRole = roleLabel('user', 'GMIM')
// Name | count 48px | points 64px, shared by every breakdown row so the number columns line up.
const breakdownColumns = 'grid grid-cols-[minmax(0,1fr)_48px_64px] items-baseline gap-x-3'

// Canvas part KisiKaydi (brief §9.7): name (focus title), role, "8 puan, sıra 1 / 10" as the big value; then the
// term's breakdown by barem with a Toplam row (600, one hairline above it, K6), the last five tasks, upcoming
// supervisions and contact. Sections are separated by space (32px phone, 40px desktop), not lines.
export function PersonRecord({ name, role, points, rank, total, breakdown, recentTasks, upcomingSupervisions, contact }: PersonRecordProps) {
  return (
    <div data-part="person-record" className="flex min-w-0 flex-col gap-8 lg:gap-10">
      <div className="flex min-w-0 flex-col gap-1">
        {/* The record container moves focus here when the record opens (for a screen reader); not a control, so no ring,
            as on RecordGrid's heading. */}
        <h2 tabIndex={-1} className="text-focus-title text-balance wrap-anywhere text-ink focus-visible:outline-none">{name}</h2>
        {role && role !== plainRole && <span className="text-meta text-ink-muted">{role}</span>}
        {points !== undefined && (
          <span className="mt-3 text-figure text-ink">{rank ? `${formatPoints(points)}, sıra ${rank} / ${total}` : `${formatPoints(points)}, sırada değil`}</span>
        )}
      </div>

      {breakdown && breakdown.length === 0 && (
        <section aria-label="Bu dönem">
          <EmptyLine text="Bu dönem puan yok." />
        </section>
      )}
      {breakdown && breakdown.length > 0 && (
        <section aria-label="Bu dönem">
          <div role="table" aria-label="Barem dökümü" className="flex flex-col">
            <div role="row" className={`${breakdownColumns} border-b border-hairline pb-2 text-section-label text-ink-muted`}>
              <span role="columnheader">Bu dönem</span>
              <span role="columnheader" className="text-right">Adet</span>
              <span role="columnheader" className="text-right">Puan</span>
            </div>
            {breakdown.map((row) => (
              <div key={row.label} role="row" className={`${breakdownColumns} border-b border-hairline py-3.5 text-body text-ink lg:py-2.5`}>
                <span role="cell" className="min-w-0 wrap-anywhere">{row.label}</span>
                <span role="cell" data-numeric="true" className="text-right text-ink-muted tabular-nums">{row.count}</span>
                <span role="cell" data-numeric="true" className="text-right tabular-nums">{row.points}</span>
              </div>
            ))}
            {/* K6: the last row's hairline is the one line above Toplam; Toplam and its points 600, the count muted. */}
            <div role="row" data-total="true" className={`${breakdownColumns} pt-3.5 text-body text-ink lg:pt-2.5`}>
              <span role="cell" data-strong="true" className="font-semibold">Toplam</span>
              <span role="cell" data-numeric="true" className="text-right text-ink-muted tabular-nums">{breakdown.reduce((sum, row) => sum + row.count, 0)}</span>
              <span role="cell" data-numeric="true" data-strong="true" className="text-right font-semibold tabular-nums">{breakdown.reduce((sum, row) => sum + row.points, 0)}</span>
            </div>
          </div>
        </section>
      )}

      {recentTasks && <RowSection label="Son görevler" rows={recentTasks.slice(0, 5)} emptyText="Bu dönem görev yok." />}
      {upcomingSupervisions && <RowSection label="Yaklaşan gözetmenlikler" rows={upcomingSupervisions} emptyText="Yaklaşan gözetmenlik yok." />}

      {contact && (
        <section aria-label="İletişim">
          <SectionLabel level={3}>İletişim</SectionLabel>
          <dl className="grid grid-cols-[96px_minmax(0,1fr)] items-baseline gap-3 lg:grid-cols-[112px_minmax(0,1fr)]">
            {contact.map((row) => (
              <Fragment key={row.label}>
                <dt className="text-meta text-ink-muted">{row.label}</dt>
                <dd className="min-w-0 text-body text-ink wrap-anywhere">{row.value}</dd>
              </Fragment>
            ))}
          </dl>
        </section>
      )}
    </div>
  )
}

function RowSection({ label, rows, emptyText }: { label: string; rows: PersonTaskRow[]; emptyText: string }) {
  return (
    <section aria-label={label}>
      <SectionLabel level={3}>{label}</SectionLabel>
      {rows.length ? (
        <ul>
          {rows.map((row, index) => <Row key={`${index}-${row.title}`} {...row} />)}
        </ul>
      ) : (
        <EmptyLine text={emptyText} />
      )}
    </section>
  )
}
