import Link from 'next/link'
import { deviationLabel, formatDay, formatDeviation, formatPoints, roleLabel } from '@/lib/format'
import { cn } from '@/lib/utils'
import { lineBoxTint } from '@/components/design-system/row'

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
      // false keeps the page where it is: a Peek link (`?acik=`) opens beside the list (C6).
      scroll?: boolean
      // The person whose record is open beside the list (the Sıra's queue layout): marked as Row marks its selection.
      current?: boolean
      // The record-navigation click (the way back names this screen), as on Row.
      linkProps?: Pick<React.ComponentProps<typeof Link>, 'onClick'> & { 'data-record-focus'?: string }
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
// The Görevlendirme sırası (queue) adds deviation (a signed number only, no picture; Fatih 2026-12-05), task count
// and last task. From a 768 px wide list (`--container-list-wide`, the row's own width, `@container/point`, so the Sıra's list in the queue layout's
// pane takes two lines like a phone): one line, six columns. Narrower the row takes two lines: rank, name, points on
// top; the three queue cells under the name, separated by space, not by dots (DESIGN.md "Bırakılanlar"); the wrapper
// becomes `contents` when wide so its cells join the row's grid.
const columns = 'grid grid-cols-[32px_minmax(0,1fr)_64px] gap-x-3'
const embeddedColumns = 'grid grid-cols-[32px_minmax(0,1fr)_auto] gap-x-3'
const queueColumns = 'grid grid-cols-[24px_minmax(0,1fr)_64px] gap-x-1 @min-list-wide/point:grid-cols-[32px_minmax(0,1fr)_64px_112px_56px_96px] @min-list-wide/point:gap-x-3'
const plainRole = roleLabel('user', 'GMIM')

// Canvas part PuanSatiri (brief §9.7). Rank muted and points 600, both right-aligned tabular figures; the role stays
// beside the name in Görevlendirme sırası so the metadata can use the second line.
// Rows are <li> siblings inside a <ul>, a hairline between them, none under the last.
export function PointRow(props: PointRowProps) {
  if (props.header) {
    return (
      <li data-part="point-row" data-width="fill" aria-hidden="true" className="@container/point list-none">
        <span className={cn(props.queue ? queueColumns : columns, 'pb-2 text-section-label')}>
        <span />
        <span>Ad</span>
        <span className="text-right">Puan</span>
        {props.queue && (
          <>
            <span className="hidden text-right @min-list-wide/point:block">Paydan sapma</span>
            <span className="hidden text-right @min-list-wide/point:block">Görev</span>
            <span className="hidden text-right @min-list-wide/point:block">Son görev</span>
          </>
        )}
        </span>
      </li>
    )
  }

  const { rank, name, role, points, href, scroll, current, linkProps, self, deviation, taskCount = 0, lastTask = null, embedded = false } = props
  const queue = deviation !== undefined
  const body = (
    <span data-slot="body" className={cn(embedded ? embeddedColumns : queue ? queueColumns : columns, 'items-baseline border-b border-hairline py-3.5 group-last/point:border-transparent lg:not-any-pointer-coarse:py-2.5 @min-list-wide/point:min-h-11 @min-list-wide/point:content-center @min-list-wide/point:py-0')}>
      <span data-slot="rank" data-numeric="true" data-align="end" className="text-right text-meta tabular-nums">{rank}</span>
      <span className={cn('flex min-w-0', queue
        ? 'flex-row items-baseline gap-2'
        : 'flex-col gap-0.5 @min-list-wide/point:flex-row @min-list-wide/point:items-baseline @min-list-wide/point:gap-2')}>
        {/* Only the name is cut short; "(siz)" stays visible on the narrowest phone. */}
        <span data-slot="name" className="flex min-w-0 text-list-title">
          <span title={name} className="truncate">{name}</span>
          {self && <span data-slot="self" className="shrink-0 whitespace-pre text-meta"> (siz)</span>}
        </span>
        {role && role !== plainRole && <span data-slot="role" className={cn('truncate text-meta', queue && 'shrink-0')}>{role}</span>}
      </span>
      {embedded ? (
        <span data-slot="points" data-numeric="true" data-align="end" data-emphasis="value" className="whitespace-nowrap text-right text-meta tabular-nums">{formatPoints(points)}</span>
      ) : (
        <span data-slot="points" data-numeric="true" data-align="end" data-emphasis="strong" className="text-right text-list-title font-semibold tabular-nums">{points}</span>
      )}
      {queue && (
        <span data-slot="queue" className="col-span-2 col-start-2 mt-1 flex flex-wrap items-baseline gap-1 @min-list-wide/point:contents">
          {/* The signed number is for the eye; a screen reader hears the direction in words (the header row is hidden). */}
          <span data-slot="deviation" data-numeric="true" data-align="end" className="whitespace-nowrap text-meta tabular-nums @min-list-wide/point:text-right">
            <span aria-hidden="true">{formatDeviation(deviation)}<span className="@min-list-wide/point:hidden"> sapma</span></span>
            {/* Each spoken cell starts with ", " so a screen reader does not run it into the number before it. */}
            <span className="sr-only">{`, ${deviationLabel(deviation)}`}</span>
          </span>
          <span data-slot="task-count" data-numeric="true" data-align="end" className="whitespace-nowrap text-meta tabular-nums @min-list-wide/point:text-right">
            <span aria-hidden="true">{taskCount}<span className="@min-list-wide/point:hidden"> görev</span></span>
            <span className="sr-only">{`, görev sayısı ${taskCount}`}</span>
          </span>
          <span data-slot="last-task" data-numeric="true" data-align="end" className="whitespace-nowrap text-meta tabular-nums @min-list-wide/point:text-right">
            <span aria-hidden="true"><span className="@min-list-wide/point:hidden">son </span>{lastTask ? formatDay(lastTask, 'list') : '—'}</span>
            <span className="sr-only">{lastTask ? `, son görev ${formatDay(lastTask, 'spoken')}` : ', son görev yok'}</span>
          </span>
        </span>
      )}
    </span>
  )

  return (
    <li data-part="point-row" data-width="fill" className="group/point @container/point list-none">
      {href ? (
        // Row's line-box (lineBoxTint) carries the hover and the open row's tint; the link paints none.
        <div data-slot="line-box" className={lineBoxTint({ selected: !!current, interactive: true })}>
          <Link data-slot="target" href={href} scroll={scroll} aria-current={current || undefined} {...linkProps} className="-mx-3 block rounded-control px-3">
            {body}
          </Link>
        </div>
      ) : (
        <div className="-mx-3 px-3">{body}</div>
      )}
    </li>
  )
}
