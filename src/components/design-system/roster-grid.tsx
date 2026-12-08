'use client'

import Link from 'next/link'
import type { ComponentProps, KeyboardEvent, MouseEvent, ReactNode } from 'react'
import { Check, Clock, Plus, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { CALENDAR_STATUS_LABEL, CALENDAR_WAITING_LEGEND, type CalendarStatus } from './calendar-status'

export type RosterItemKind = 'exam' | 'task' | 'lesson' | 'absence'
export type RosterItemStatus = CalendarStatus
export type RosterItemSpan = 'single' | 'start' | 'middle' | 'end'
export type RosterRange = 'week' | 'month' | 'day'

const KIND_TONE: Record<RosterItemKind, string> = {
  exam: 'bg-kind-exam-bg text-kind-exam-ink',
  task: 'bg-kind-task-bg text-kind-task-ink',
  lesson: 'bg-kind-lesson-bg text-kind-lesson-ink',
  absence: 'bg-kind-absence-hatch text-kind-absence-ink',
}

const ITEM_CHIP_BASE = 'rounded-control px-1.5 py-0.5 text-label leading-tight'

const ITEM_SPAN_CLASS: Record<Exclude<RosterItemSpan, 'single'>, string> = {
  start: 'rounded-l-control rounded-r-none pl-1.5 pr-0 -mr-[calc(0.25rem+1px)] w-[calc(100%+0.25rem+1px)]',
  middle: 'rounded-none px-0 -ml-1 -mr-[calc(0.25rem+1px)] w-[calc(100%+0.5rem+1px)]',
  end: 'rounded-l-none rounded-r-control pl-0 pr-1.5 -ml-1 w-[calc(100%+0.25rem)]',
}

function RosterStatusIcon({ status }: { status?: RosterItemStatus }) {
  if (!status) return null
  if (status === 'accepted') {
    return (
      <span data-status-icon="accepted" aria-hidden="true" className="inline-flex shrink-0 items-center text-status-approved-ink">
        <Check className="size-3" strokeWidth={2.25} />
      </span>
    )
  }
  if (status === 'pending' || status === 'awaiting-approval') {
    return (
      <span data-status-icon={status} aria-hidden="true" className="inline-flex shrink-0 items-center text-status-pending-ink">
        <Clock className="size-3" strokeWidth={2.25} />
      </span>
    )
  }
  return (
    <span data-status-icon="rejected" aria-hidden="true" className="inline-flex shrink-0 items-center text-status-rejected-ink">
      <X className="size-3" strokeWidth={2.25} />
    </span>
  )
}

export type RosterGridProps = {
  children: ReactNode
  className?: string
}

// Kişi × gün çizelgesi (ADR-0039, ADR-0042): composable person × time matrix for week (7 days),
// month (28 days), and day (people × hours) ranges, with an optional side panel slot.
function RosterGridRoot({ children, className }: RosterGridProps) {
  return (
    <div data-part="roster-grid" className={cn('flex min-w-0 flex-col gap-3', className)}>
      {children}
    </div>
  )
}

function RosterGridLayout({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div data-part="roster-layout" className={cn('flex min-w-0 flex-col gap-4 xl:flex-row xl:items-stretch', className)}>
      {children}
    </div>
  )
}

function RosterGridMain({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div data-part="roster-main" className={cn('min-w-0 flex-1', className)}>
      {children}
    </div>
  )
}

function RosterGridPanel({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <aside
      data-part="roster-panel"
      aria-label={label}
      className={cn(
        'w-full shrink-0 border-t border-hairline pt-4 xl:max-h-[calc(100dvh-12.5rem)] xl:w-80 xl:overflow-y-auto xl:overscroll-contain xl:border-t-0 xl:border-l xl:pt-0 xl:pr-2 xl:pb-4 xl:pl-4',
        className,
      )}
    >
      {children}
    </aside>
  )
}

function RosterGridViewport({
  label,
  range,
  children,
  className,
}: {
  label: string
  range?: RosterRange
  children: ReactNode
  className?: string
}) {
  return (
    <div
      data-part="roster-viewport"
      data-range={range}
      className={cn(
        'max-h-[calc(100dvh-14.5rem)] min-h-0 w-full overflow-auto overscroll-contain bg-canvas',
        className,
      )}
    >
      <table
        aria-label={label}
        className={cn(
          'w-full min-w-full border-separate border-spacing-0 text-left',
          range === 'week' && 'lg:table-fixed',
        )}
      >
        {children}
      </table>
    </div>
  )
}

function RosterGridHeader({ corner, children }: { corner: ReactNode; children: ReactNode }) {
  return (
    <thead>
      <tr>
        <th
          scope="col"
          data-slot="roster-corner"
          className="sticky top-0 left-0 z-30 min-w-44 w-48 border-r border-b border-hairline bg-canvas py-2 pr-3 pl-0 text-left align-middle text-section-label whitespace-nowrap"
        >
          {corner}
        </th>
        {children}
      </tr>
    </thead>
  )
}

export type CalendarDayHeaderLabelProps = {
  weekday?: string
  dayNumber?: number
  isToday?: boolean
  isSelected?: boolean
  compact?: boolean
}

export function CalendarDayHeaderLabel({
  weekday,
  dayNumber,
  isToday,
  isSelected,
  compact,
}: CalendarDayHeaderLabelProps) {
  return (
    <span
      data-slot="column-header-label"
      className={cn(
        'inline-flex whitespace-nowrap',
        compact ? 'flex-col items-center gap-0.5' : 'items-center gap-1.5',
      )}
    >
      {weekday && (
        <span data-slot="column-weekday" className={cn('text-meta', compact && 'leading-tight', isSelected && 'text-ink')}>
          {weekday}
        </span>
      )}
      {dayNumber !== undefined && (
        <span
          data-slot="column-day-number"
          data-numeric="true"
          data-selected-badge={isSelected ? 'true' : undefined}
          className={cn(
            'tabular-nums',
            compact && 'leading-tight',
            isSelected
              ? 'selected-day-badge'
              : cn('text-list-title', isToday && 'font-semibold text-dept-ink'),
          )}
        >
          {dayNumber}
        </span>
      )}
    </span>
  )
}

export type RosterColumnHeaderProps = {
  day?: string
  weekday?: string
  dayNumber?: number
  label?: ReactNode
  isToday?: boolean
  isSelected?: boolean
  isWeekend?: boolean
  compact?: boolean
  onSelect?: () => void
  ariaLabel?: string
}

function RosterGridColumnHeader({
  day,
  weekday,
  dayNumber,
  label,
  isToday,
  isSelected,
  isWeekend,
  compact,
  onSelect,
  ariaLabel,
}: RosterColumnHeaderProps) {
  const content = label ?? (
    <CalendarDayHeaderLabel
      weekday={weekday}
      dayNumber={dayNumber}
      isToday={isToday}
      isSelected={isSelected}
      compact={compact}
    />
  )

  return (
    <th
      scope="col"
      data-day={day}
      data-today={isToday ? 'true' : undefined}
      data-selected={isSelected ? 'true' : undefined}
      data-weekend={isWeekend ? 'true' : undefined}
      data-compact={compact ? 'true' : undefined}
      className={cn(
        'sticky top-0 z-20 border-r border-b border-hairline p-0 align-middle',
        compact ? 'min-w-10 w-10' : 'min-w-30',
        isWeekend ? 'bg-calendar-weekend' : 'bg-canvas',
        onSelect && 'hover-instant hover:bg-surface-hover',
      )}
    >
      {onSelect ? (
        <button
          type="button"
          data-slot="column-header-control"
          aria-label={ariaLabel}
          aria-pressed={Boolean(isSelected)}
          onClick={onSelect}
          className={cn(
            'flex h-full min-h-10 w-full items-center gap-1 bg-transparent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring any-pointer-coarse:min-h-11',
            compact ? 'justify-center px-1 py-1 text-center' : 'justify-between px-2.5 py-2 text-left',
          )}
        >
          {content}
        </button>
      ) : (
        <div
          data-slot="column-header-control"
          className={cn(
            'flex min-h-10 items-center',
            compact ? 'justify-center px-1 py-1 text-center' : 'px-2.5 py-2',
          )}
        >
          {content}
        </div>
      )}
    </th>
  )
}

function RosterGridBody({ children }: { children: ReactNode }) {
  return <tbody>{children}</tbody>
}

function RosterGridRow({ person, children }: { person: ReactNode; children: ReactNode }) {
  return (
    <tr data-part="roster-row" className="group/roster-row">
      <th
        scope="row"
        data-slot="roster-person"
        className="sticky left-0 z-10 min-w-44 w-48 border-r border-b border-hairline bg-canvas py-2 pr-3 pl-0 text-left align-top font-normal"
      >
        {person}
      </th>
      {children}
    </tr>
  )
}

export type RosterPersonCellProps = {
  name: ReactNode
  pointsLabel: string
  lastTaskLabel: string
}

function RosterGridPersonCell({ name, pointsLabel, lastTaskLabel }: RosterPersonCellProps) {
  return (
    <div className="flex min-h-10 min-w-0 flex-col justify-center gap-0.5">
      <div className="truncate text-list-title text-ink">{name}</div>
      <div data-slot="person-meta" className="flex min-w-0 flex-nowrap items-baseline gap-x-2 overflow-hidden whitespace-nowrap text-meta">
        <span data-numeric="true" className="shrink-0 whitespace-nowrap tabular-nums">{pointsLabel}</span>
        <span className="min-w-0 truncate">{lastTaskLabel}</span>
      </div>
    </div>
  )
}

export type RosterCellProps = {
  children?: ReactNode
  overlay?: ReactNode
  isToday?: boolean
  isSelected?: boolean
  isWeekend?: boolean
  isEmpty?: boolean
  onClick?: (event: MouseEvent<HTMLTableCellElement>) => void
  className?: string
}

function RosterGridCell({ children, overlay, isToday, isSelected, isWeekend, isEmpty, onClick, className }: RosterCellProps) {
  return (
    <td
      data-part="roster-cell"
      data-today={isToday ? 'true' : undefined}
      data-selected={isSelected ? 'true' : undefined}
      data-weekend={isWeekend ? 'true' : undefined}
      data-empty={isEmpty ? 'true' : undefined}
      onClick={onClick}
      className={cn(
        'relative h-14 min-h-14 border-r border-b border-hairline p-1.5 align-top',
        isWeekend ? 'bg-calendar-weekend' : 'bg-canvas',
        !isEmpty && 'hover-instant hover:bg-surface-hover',
        className,
      )}
    >
      {overlay}
      <div className={cn('flex min-h-11 flex-col gap-1', overlay && 'pointer-events-none relative z-1')}>{children}</div>
    </td>
  )
}

export type RosterItemProps = {
  kind: RosterItemKind
  status?: RosterItemStatus
  span?: RosterItemSpan
  label: string
  title?: string
  letter?: string
  ariaLabel?: string
  href?: string
  focusKey?: string
  onLinkClick?: (event: MouseEvent<HTMLAnchorElement>) => void
  onClick?: () => void
  selected?: boolean
  className?: string
}

function RosterGridItem({ kind, status, span, label, title, letter, ariaLabel, href, focusKey, onLinkClick, onClick, selected, className }: RosterItemProps) {
  const interactive = Boolean(href || onClick)
  const spanKey = span && span !== 'single' ? span : undefined
  const isContinuation = spanKey === 'middle' || spanKey === 'end'
  const accessibleName = ariaLabel ?? (status ? `${title ?? label}, ${CALENDAR_STATUS_LABEL[status]}` : (title ?? label))
  const shared = cn(
    'flex min-w-0 items-center gap-1 text-left py-0.5 text-label leading-tight',
    spanKey ? ITEM_SPAN_CLASS[spanKey] : 'w-full rounded-control px-1.5',
    selected ? 'bg-surface-selected text-ink ring-2 ring-ring' : KIND_TONE[kind],
    interactive && 'pointer-events-auto pressable hover:ring-1 hover:ring-hairline-strong focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring',
    className,
  )

  const inner = isContinuation ? (
    <span aria-hidden="true" data-slot="item-continuation" className="select-none">{'\u00A0'}</span>
  ) : (
    <>
      <RosterStatusIcon status={status} />
      {letter ? (
        <span aria-hidden="true" data-slot="item-letter" className="shrink-0 font-semibold">{letter}</span>
      ) : (
        <span data-slot="item-label" className="min-w-0 truncate">{label}</span>
      )}
    </>
  )

  if (href) {
    return (
      <Link
        href={href}
        scroll={false}
        data-part="roster-item"
        data-kind={kind}
        data-status={status}
        data-span={spanKey}
        data-record-focus={focusKey}
        aria-label={accessibleName}
        title={title ?? label}
        onClick={onLinkClick}
        className={shared}
      >
        {inner}
      </Link>
    )
  }

  if (onClick) {
    return (
      <button
        type="button"
        data-part="roster-item"
        data-kind={kind}
        data-status={status}
        data-span={spanKey}
        aria-label={accessibleName}
        title={title ?? label}
        onClick={onClick}
        className={shared}
      >
        {inner}
      </button>
    )
  }

  return (
    <div
      data-part="roster-item"
      data-kind={kind}
      data-status={status}
      data-span={spanKey}
      aria-label={accessibleName}
      title={title ?? label}
      className={shared}
    >
      {inner}
    </div>
  )
}

function RosterGridOverflow({ label, onClick }: { label: string; onClick?: () => void }) {
  if (onClick) {
    return (
      <button
        type="button"
        data-part="roster-overflow"
        onClick={onClick}
        className="pointer-events-auto self-start rounded-control px-1.5 text-left text-meta text-ink-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-ring"
      >
        {label}
      </button>
    )
  }
  return (
    <span data-part="roster-overflow" className="self-start px-1.5 text-meta text-ink-muted">
      {label}
    </span>
  )
}

function RosterGridEmptyCellButton({
  label,
  className,
  ...props
}: { label: string } & Omit<ComponentProps<'button'>, 'aria-label'>) {
  return (
    <button
      type="button"
      aria-label={label}
      {...props}
      className={cn(
        'group/empty absolute inset-0 flex items-center justify-center text-ink-muted focus-visible:bg-surface-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring data-[state=open]:bg-surface-hover hover-instant hover:bg-surface-hover',
        className,
      )}
    >
      <Plus
        aria-hidden="true"
        className="size-3.5 opacity-0 pointer-coarse:hidden transition-opacity duration-(--dur-micro) ease-(--ease-out) group-hover/empty:opacity-100 group-hover/empty:duration-0 group-focus-visible/empty:opacity-100 group-focus-visible/empty:duration-0 group-data-[state=open]/empty:opacity-100 group-data-[state=open]/empty:duration-0"
      />
    </button>
  )
}

const KIND_LEGEND: readonly { kind: RosterItemKind; letter: string; label: string }[] = [
  { kind: 'exam', letter: 'S', label: 'Sınav' },
  { kind: 'task', letter: 'G', label: 'Görev' },
  { kind: 'lesson', letter: 'D', label: 'Ders' },
  { kind: 'absence', letter: 'Y', label: 'Yokluk' },
]

const STATUS_LEGEND: readonly { status: RosterItemStatus; label: string }[] = [
  { status: 'accepted', label: 'kabul etti' },
  { status: 'pending', label: CALENDAR_WAITING_LEGEND },
  { status: 'rejected', label: 'reddetti' },
]

function RosterGridLegend({ range, className }: { range?: RosterRange; className?: string }) {
  return (
    <div
      data-part="roster-legend"
      aria-label="Takvim açıklaması"
      className={cn('flex flex-wrap items-center gap-x-3 gap-y-2 text-meta', className)}
    >
      {KIND_LEGEND.map((item) => (
        <span
          key={item.kind}
          data-legend-item={item.kind}
          className={cn('inline-flex items-center gap-1', ITEM_CHIP_BASE, KIND_TONE[item.kind])}
        >
          {range === 'month' ? (
            <>
              <span className="font-semibold">{item.letter}</span>{' '}
              <span>{item.label}</span>
            </>
          ) : (
            item.label
          )}
        </span>
      ))}
      {STATUS_LEGEND.map((item) => (
        <span key={item.status} data-legend-item={item.status} className="inline-flex items-center gap-1.5">
          <RosterStatusIcon status={item.status} />
          <span>{item.label}</span>
        </span>
      ))}
    </div>
  )
}

const skeletonBar = 'block rounded-control bg-surface-hover'

function RosterGridSkeleton({ rows = 6, columns = 7 }: { rows?: number; columns?: number }) {
  return (
    <div role="status" aria-label="Takvim yükleniyor" aria-busy="true" className="w-full overflow-hidden bg-canvas">
      <div className="grid border-b border-hairline" style={{ gridTemplateColumns: `12rem repeat(${columns}, minmax(0, 1fr))` }}>
        <div className="border-r border-hairline py-3 pr-3 pl-0">
          <span className={`${skeletonBar} h-3.5 w-28`} />
        </div>
        {Array.from({ length: columns }, (_, i) => (
          <div key={i} className="border-r border-hairline px-2.5 py-3">
            <span className={`${skeletonBar} h-3.5 w-12`} />
          </div>
        ))}
      </div>
      {Array.from({ length: rows }, (_, rowIndex) => (
        <div
          key={rowIndex}
          className="grid border-b border-hairline"
          style={{ gridTemplateColumns: `12rem repeat(${columns}, minmax(0, 1fr))` }}
        >
          <div className="flex flex-col gap-1.5 border-r border-hairline py-3 pr-3 pl-0">
            <span className={`${skeletonBar} h-3.5 w-24`} />
            <span className={`${skeletonBar} h-3 w-20`} />
          </div>
          {Array.from({ length: columns }, (_, colIndex) => (
            <div key={colIndex} className="flex flex-col gap-1.5 border-r border-hairline p-2">
              {(rowIndex + colIndex) % 3 === 0 && <span className={`${skeletonBar} h-5 w-4/5`} />}
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}

export type RosterDayStripItem = {
  day: string
  weekday: string
  dayNumber: number
  isToday?: boolean
  isSelected?: boolean
  hasWork?: boolean
  ariaLabel: string
}

export type RosterDayStripProps = {
  label: string
  days: readonly RosterDayStripItem[]
  onSelect: (day: string) => void
  className?: string
}

// 7-day touch strip for < 1024 px and phones (E5-13): >= 44x44 px day targets, zero horizontal overflow.
function RosterGridDayStrip({ label, days, onSelect, className }: RosterDayStripProps) {
  const activeIndex = Math.max(0, days.findIndex((item) => item.isSelected))

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement | null
    const day = target?.dataset.day
    if (!day || event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented) return
    const index = days.findIndex((item) => item.day === day)
    if (index === -1) return
    let nextIndex = -1
    if (event.key === 'ArrowLeft') nextIndex = index - 1
    else if (event.key === 'ArrowRight') nextIndex = index + 1
    else if (event.key === 'Home') nextIndex = 0
    else if (event.key === 'End') nextIndex = days.length - 1
    if (nextIndex < 0 || nextIndex >= days.length) return
    const nextButton = event.currentTarget.querySelector<HTMLButtonElement>(`[data-day="${days[nextIndex].day}"]`)
    if (!nextButton) return
    event.preventDefault()
    nextButton.focus()
  }

  return (
    <div
      role="group"
      aria-label={label}
      data-part="day-strip"
      onKeyDown={handleKeyDown}
      className={cn('grid w-full min-w-0 grid-cols-7 gap-0.5', className)}
    >
      {days.map((item, index) => (
        <button
          key={item.day}
          type="button"
          data-day={item.day}
          data-today={item.isToday ? 'true' : undefined}
          aria-label={item.ariaLabel}
          aria-pressed={item.isSelected}
          tabIndex={index === activeIndex ? 0 : -1}
          onClick={() => onSelect(item.day)}
          className={cn(
            'pressable relative flex min-h-11 min-w-11 w-full flex-col items-center justify-center gap-0.5 rounded-control px-0.5 pt-1 pb-2 text-center focus-visible:outline-2 focus-visible:outline-ring',
            item.isSelected
              ? 'bg-ink text-on-accent'
              : item.isToday
                ? 'text-dept-ink ring-1 ring-inset ring-dept hover:bg-surface-hover'
                : 'text-ink hover:bg-surface-hover',
          )}
        >
          <span className={cn('text-label leading-tight', item.isSelected ? 'text-on-accent/80' : item.isToday ? 'text-dept-ink' : 'text-ink-muted')}>
            {item.weekday}
          </span>
          <span
            data-numeric="true"
            className={cn(
              'text-body leading-tight tabular-nums',
              item.isSelected ? 'text-on-accent' : item.isToday ? 'text-dept-ink' : 'text-ink',
              item.isToday && 'font-semibold',
            )}
          >
            {item.dayNumber}
          </span>
          {item.hasWork && (
            <span
              data-part="event-mark"
              aria-hidden="true"
              className={cn(
                'absolute bottom-1 left-[calc(50%-8px)] h-0.5 w-4 rounded-full',
                item.isSelected ? 'bg-on-accent' : 'bg-dept',
              )}
            />
          )}
        </button>
      ))}
    </div>
  )
}

export const RosterGrid = Object.assign(RosterGridRoot, {
  Layout: RosterGridLayout,
  Main: RosterGridMain,
  Panel: RosterGridPanel,
  Viewport: RosterGridViewport,
  DayStrip: RosterGridDayStrip,
  Header: RosterGridHeader,
  ColumnHeader: RosterGridColumnHeader,
  Body: RosterGridBody,
  Row: RosterGridRow,
  PersonCell: RosterGridPersonCell,
  Cell: RosterGridCell,
  Item: RosterGridItem,
  Overflow: RosterGridOverflow,
  EmptyCellButton: RosterGridEmptyCellButton,
  StatusIcon: RosterStatusIcon,
  Legend: RosterGridLegend,
  Skeleton: RosterGridSkeleton,
})
