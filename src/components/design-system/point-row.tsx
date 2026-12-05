import Link from 'next/link'
import { deviationLabel, formatDay, formatDeviation, formatPoints, roleLabel } from '@/lib/format'
import { cn } from '@/lib/utils'

export type PointRowProps =
  // `queue` draws the Görevlendirme sırası columns (E2) in the header; rows show them when they are given.
  | { header: true; queue?: boolean }
  | {
      header?: false
      rank: number
      name: string
      // The role as words (roleLabel); an Ar.Gör.'s role is not written, everyone on the list is one.
      role?: string
      points: number
      href?: string
      // false keeps the page where it is: a Peek link (`?peek=`) opens beside the list (C6).
      scroll?: boolean
      // A strip inside another screen's list column (the inbox): it fills the column, so its right edge is the column's,
      // and the points read like a Row value ("8 puan", muted) so one screen has one kind of number.
      embedded?: boolean
      // The signed-in person's own row: "(siz)" beside the name, never a box (brief §9.9 K7).
      self?: boolean
      // Görevlendirme sırası only (ADR-0025): total − equal share, this period's task count and last task date. The
      // inbox strip and the showcase leave them out and look as before.
      deviation?: number
      taskCount?: number
      lastTask?: string | null
    }

// Rank 32px | name | points 64px; one grid for the header and every row so the columns line up. The table fills the
// panel like every list (ADR-0017 1-A); an embedded strip sizes the points to their words.
const columns = 'grid grid-cols-[32px_minmax(0,1fr)_64px] gap-x-3'
const embeddedColumns = 'grid grid-cols-[32px_minmax(0,1fr)_auto] gap-x-3'
const queueColumns = 'grid grid-cols-[32px_minmax(0,1fr)_64px_72px_56px_96px] gap-x-3'
const plainRole = roleLabel('user', 'GMIM')

// Canvas part PuanSatiri (brief §9.7). Rank muted and points 600, both right-aligned tabular figures; name in ink with
// the role under it when it is not Ar.Gör.
// Rows are <li> siblings inside a <ul>, a hairline between them, none under the last.
export function PointRow(props: PointRowProps) {
  if (props.header) {
    return (
      <li data-part="point-row" data-width="fill" aria-hidden="true" className={cn(props.queue ? queueColumns : columns, 'list-none pb-2 text-section-label')}>
        <span />
        <span>Ad</span>
        <span className="text-right">Puan</span>
        {props.queue && (
          <>
            <span className="text-right">Sapma</span>
            <span className="text-right">Görev</span>
            <span className="text-right">Son görev</span>
          </>
        )}
      </li>
    )
  }

  const { rank, name, role, points, href, scroll, self, deviation, taskCount = 0, lastTask = null, embedded = false } = props
  const queue = deviation !== undefined
  const body = (
    <span className={cn(embedded ? embeddedColumns : queue ? queueColumns : columns, 'items-baseline border-b border-hairline py-3.5 group-last/point:border-transparent lg:not-any-pointer-coarse:py-2.5')}>
      <span data-slot="rank" data-numeric="true" data-align="end" className="text-right text-meta tabular-nums">{rank}</span>
      <span className="flex min-w-0 flex-col gap-0.5">
        <span data-slot="name" title={name} className="truncate text-list-title">
          {name}
          {self && <span data-slot="self" className="text-meta"> (siz)</span>}
        </span>
        {role && role !== plainRole && <span data-slot="role" className="truncate text-meta">{role}</span>}
      </span>
      {embedded ? (
        <span data-slot="points" data-numeric="true" data-align="end" data-emphasis="value" className="whitespace-nowrap text-right text-meta tabular-nums">{formatPoints(points)}</span>
      ) : (
        <span data-slot="points" data-numeric="true" data-align="end" data-emphasis="strong" className="text-right text-list-title font-semibold tabular-nums">{points}</span>
      )}
      {queue && (
        // The signed number is for the eye; a screen reader hears the direction in words (the header row is hidden).
        <span data-slot="deviation" data-numeric="true" data-align="end" className="text-right text-meta tabular-nums">
          <span aria-hidden="true">{formatDeviation(deviation)}</span>
          <span className="sr-only">{deviationLabel(deviation)}</span>
        </span>
      )}
      {queue && (
        <span data-slot="task-count" data-numeric="true" data-align="end" className="text-right text-meta tabular-nums">
          <span aria-hidden="true">{taskCount}</span>
          <span className="sr-only">{`görev sayısı ${taskCount}`}</span>
        </span>
      )}
      {queue && (
        <span data-slot="last-task" data-numeric="true" data-align="end" className="whitespace-nowrap text-right text-meta tabular-nums">
          <span aria-hidden="true">{lastTask ? formatDay(lastTask, 'list') : '—'}</span>
          <span className="sr-only">{lastTask ? `son görev ${formatDay(lastTask, 'spoken')}` : 'son görev yok'}</span>
        </span>
      )}
    </span>
  )

  return (
    <li data-part="point-row" data-width="fill" className="group/point list-none">
      {href ? (
        // The hit area runs 12px past the text on both sides, like Row, so the columns keep the page's left edge.
        <Link href={href} scroll={scroll} className="-mx-3 block rounded-control px-3 hover-instant hover:bg-surface-hover active:bg-surface-hover">
          {body}
        </Link>
      ) : (
        <div className="-mx-3 px-3">{body}</div>
      )}
    </li>
  )
}
