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
      // The largest deviation (absolute) in the department: the bar's full length.
      deviationScale?: number
      taskCount?: number
      lastTask?: string | null
    }

// Rank 32px | name | points 64px; one grid for the header and every row so the columns line up. The table fills the
// panel like every list (ADR-0017 1-A); an embedded strip sizes the points to their words.
// The Görevlendirme sırası (queue) adds deviation (bar + signed number), task count and last task. From md (768px): one line,
// six columns. Below md the row takes two lines: rank, name, points on top; the three queue cells under the name,
// separated by space, not by dots (DESIGN.md "Bırakılanlar"); the wrapper becomes `contents` at md so its cells join
// the row's grid.
const columns = 'grid grid-cols-[32px_minmax(0,1fr)_64px] gap-x-3'
const embeddedColumns = 'grid grid-cols-[32px_minmax(0,1fr)_auto] gap-x-3'
const queueColumns = 'grid grid-cols-[32px_minmax(0,1fr)_64px] gap-x-3 md:grid-cols-[32px_minmax(0,1fr)_64px_168px_56px_96px]'
const plainRole = roleLabel('user', 'GMIM')

// The deviation as a bar from the equal-share line in the middle: left below the share, right above. Scale = the largest
// deviation in the department, so the longest bar reaches the edge. One neutral ink for both sides: above the share is
// not "bad" (ADR-0025, spec E2); direction reads from the side and the sign. Hidden from screen readers (the words are
// in the cell). Data end rounded (full, the corner scale), the share line square (dataviz mark spec).
function DeviationBar({ value, scale }: { value: number; scale: number }) {
  const length = scale > 0 ? Math.min(Math.abs(value) / scale, 1) * 50 : 0
  return (
    <span aria-hidden="true" data-slot="deviation-bar" className="relative mr-1.5 inline-block h-3 w-14 align-middle md:mr-2 md:w-28">
      <span className="absolute inset-y-0 left-1/2 w-px bg-control-border" />
      {length > 0 && (
        <span
          className={cn('absolute top-1/2 h-1.5 -translate-y-1/2 bg-ink-muted', value < 0 ? 'rounded-l-full' : 'rounded-r-full')}
          // At least 3px, so a small deviation still reads as a bar, not a dot on the line (visual review 1).
          style={value < 0 ? { right: '50%', width: `max(3px, ${length}%)` } : { left: '50%', width: `max(3px, ${length}%)` }}
        />
      )}
    </span>
  )
}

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
            <span className="hidden text-right md:block">Paydan sapma</span>
            <span className="hidden text-right md:block">Görev</span>
            <span className="hidden text-right md:block">Son görev</span>
          </>
        )}
      </li>
    )
  }

  const { rank, name, role, points, href, scroll, self, deviation, deviationScale = 0, taskCount = 0, lastTask = null, embedded = false } = props
  const queue = deviation !== undefined
  const body = (
    <span className={cn(embedded ? embeddedColumns : queue ? queueColumns : columns, 'items-baseline border-b border-hairline py-3.5 group-last/point:border-transparent lg:not-any-pointer-coarse:py-2.5')}>
      <span data-slot="rank" data-numeric="true" data-align="end" className="text-right text-meta tabular-nums">{rank}</span>
      <span className="flex min-w-0 flex-col gap-0.5">
        {/* Only the name is cut short; "(siz)" stays visible on the narrowest phone. */}
        <span data-slot="name" className="flex min-w-0 text-list-title">
          <span title={name} className="truncate">{name}</span>
          {self && <span data-slot="self" className="shrink-0 whitespace-pre text-meta"> (siz)</span>}
        </span>
        {role && role !== plainRole && <span data-slot="role" className="truncate text-meta">{role}</span>}
      </span>
      {embedded ? (
        <span data-slot="points" data-numeric="true" data-align="end" data-emphasis="value" className="whitespace-nowrap text-right text-meta tabular-nums">{formatPoints(points)}</span>
      ) : (
        <span data-slot="points" data-numeric="true" data-align="end" data-emphasis="strong" className="text-right text-list-title font-semibold tabular-nums">{points}</span>
      )}
      {queue && (
        <span data-slot="queue" className="col-span-2 col-start-2 mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1 md:contents">
          {/* The signed number is for the eye; a screen reader hears the direction in words (the header row is hidden). */}
          {/* Inline, not flex: the cell keeps the text baseline, so it lines up with the name even under a role line. */}
          <span data-slot="deviation" data-numeric="true" data-align="end" className="whitespace-nowrap text-meta tabular-nums md:text-right">
            <DeviationBar value={deviation} scale={deviationScale} />
            <span aria-hidden="true" className="inline-block text-right md:min-w-10">{formatDeviation(deviation)}<span className="md:hidden"> sapma</span></span>
            {/* Each spoken cell starts with ", " so a screen reader does not run it into the number before it. */}
            <span className="sr-only">{`, ${deviationLabel(deviation)}`}</span>
          </span>
          <span data-slot="task-count" data-numeric="true" data-align="end" className="whitespace-nowrap text-meta tabular-nums md:text-right">
            <span aria-hidden="true">{taskCount}<span className="md:hidden"> görev</span></span>
            <span className="sr-only">{`, görev sayısı ${taskCount}`}</span>
          </span>
          <span data-slot="last-task" data-numeric="true" data-align="end" className="whitespace-nowrap text-meta tabular-nums md:text-right">
            <span aria-hidden="true"><span className="md:hidden">son </span>{lastTask ? formatDay(lastTask, 'list') : '—'}</span>
            <span className="sr-only">{lastTask ? `, son görev ${formatDay(lastTask, 'spoken')}` : ', son görev yok'}</span>
          </span>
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
