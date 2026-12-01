'use client'

import Link from 'next/link'
import { useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { EmptyLine } from '@/components/design-system/empty-line'
import { formatDay, formatMonth, formatWeekdayShort, formatWeekRange } from '@/lib/format'
import { cn } from '@/lib/utils'

export type MonthGridMonth = { year: number; month: number }
export type MonthGridView = 'month' | 'week' | 'list'

export type MonthGridEvent = {
  id: string
  // 'YYYY-MM-DD', a calendar day.
  date: string
  // 'HH:MM'; endTime sizes the block in the week view (two hours when absent).
  time: string
  endTime?: string
  // The short name a month cell has room for ("GEM 312E"); title is the full one ("GEM 312E Gemi Makineleri II").
  label: string
  title?: string
  place?: string
  // 'own' marks the viewer's own exam. missing is how many supervisors are still needed: only managers' data carries it.
  tone?: 'own' | 'default'
  missing?: number
}

export type MonthGridProps = {
  month: MonthGridMonth
  events: MonthGridEvent[]
  // Days are 'YYYY-MM-DD'.
  selectedDay: string | null
  today: string
  view: MonthGridView
  onSelectDay: (day: string) => void
  onMonthChange: (month: MonthGridMonth) => void
  onToday: () => void
  onViewChange: (view: MonthGridView) => void
  // An event opens its record: a link when eventHref is given (onOpenEvent may still take over the click, as a Peek
  // does), otherwise a button that calls onOpenEvent.
  eventHref?: (event: MonthGridEvent) => string
  onOpenEvent?: (event: MonthGridEvent, click: MouseEvent) => void
}

const VIEWS: { key: MonthGridView; label: string }[] = [
  { key: 'month', label: 'Ay' },
  { key: 'week', label: 'Hafta' },
  { key: 'list', label: 'Liste' },
]
const MAX_BLOCKS = 3
// Week view: 08:00 to 20:00. A 30-minute slot takes 44px on touch screens.
const FIRST_HOUR = 8
const LAST_HOUR = 20

const DAY_MS = 86_400_000
const addDays = (day: string, n: number) => new Date(Date.parse(day) + n * DAY_MS).toISOString().slice(0, 10)
// Monday is 0.
const weekdayIndex = (day: string) => (new Date(day).getUTCDay() + 6) % 7
const monthOf = (day: string): MonthGridMonth => ({ year: Number(day.slice(0, 4)), month: Number(day.slice(5, 7)) })
const firstOf = ({ year, month }: MonthGridMonth) => `${year}-${String(month).padStart(2, '0')}-01`
const inMonth = (day: string | null, month: MonthGridMonth) => !!day && day.startsWith(firstOf(month).slice(0, 8))
const shiftMonth = ({ year, month }: MonthGridMonth, n: number): MonthGridMonth => {
  const index = year * 12 + month - 1 + n
  return { year: Math.floor(index / 12), month: (index % 12) + 1 }
}
const minutes = (time: string) => {
  const [h, m] = time.split(':').map(Number)
  return h * 60 + (m || 0)
}

function monthCells(month: MonthGridMonth): string[] {
  const first = firstOf(month)
  const shift = weekdayIndex(first)
  const length = new Date(Date.UTC(month.year, month.month, 0)).getUTCDate()
  return Array.from({ length: Math.ceil((shift + length) / 7) * 7 }, (_, i) => addDays(first, i - shift))
}

function byDay(events: MonthGridEvent[]) {
  const days = new Map<string, MonthGridEvent[]>()
  for (const event of events) days.set(event.date, [...(days.get(event.date) ?? []), event])
  for (const list of days.values()) list.sort((a, b) => a.time.localeCompare(b.time))
  return days
}

// The name under the code in a week block: the title without the code it starts with.
const courseName = (event: MonthGridEvent) => (event.title?.startsWith(`${event.label} `) ? event.title.slice(event.label.length + 1) : event.title)
const missingWords = (event: MonthGridEvent) => (event.missing ? `${event.missing} gözetmen eksik` : '')
const longLabel = (event: MonthGridEvent) => [`${event.time} ${event.title ?? event.label}`, missingWords(event)].filter(Boolean).join(', ')
const dayLabel = (day: string, count: number) => `${formatDay(day, 'weekday')}${count ? `, ${count} sınav` : ''}`

function chunk<T>(items: T[], size: number): T[][] {
  return Array.from({ length: Math.ceil(items.length / size) }, (_, i) => items.slice(i * size, i * size + size))
}

// Canvas part AyIzgara (brief §9.6). One component; the phone shape (44px day buttons, a mark under days with exams and
// the selected day's exams below) and the desktop shape (month cells with up to three blocks, week columns, a list) are
// both drawn and CSS shows one at 1024px. Day numbers and times are the only tabular figures.
export function MonthGrid(props: MonthGridProps) {
  const { month, events, selectedDay, today, view } = props
  const days = byDay(events)
  const cells = monthCells(month)
  const heads = cells.slice(0, 7).map((day) => formatWeekdayShort(day))
  // The one day button in the tab order (roving tabindex): the last one focused, else the selected day, else today,
  // else the 1st.
  const [focusDay, setFocusDay] = useState<string | null>(null)
  const rovingDay = [focusDay, selectedDay, today].find((day) => inMonth(day, month)) ?? firstOf(month)
  const opens: Opens = { eventHref: props.eventHref, onOpenEvent: props.onOpenEvent }

  // Arrow keys move a day or a week, Home and End to the week's ends. With nothing in that direction the key is left to
  // the browser, so the page still scrolls.
  const onGridKey = (event: KeyboardEvent<HTMLElement>) => {
    const day = (event.target as HTMLElement).dataset.day
    if (!day || event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented) return
    const steps: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7, Home: -weekdayIndex(day), End: 6 - weekdayIndex(day) }
    if (!(event.key in steps)) return
    const next = addDays(day, steps[event.key])
    const target = event.currentTarget.querySelector<HTMLElement>(`[data-day="${next}"]`)
    if (!target) return
    event.preventDefault()
    setFocusDay(next)
    target.focus()
    target.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
  }
  const pick = (day: string) => {
    setFocusDay(day)
    props.onSelectDay(day)
  }

  const weekStart = selectedDay && inMonth(selectedDay, month) ? selectedDay : inMonth(today, month) ? today : firstOf(month)
  const monday = addDays(weekStart, -weekdayIndex(weekStart))
  const week = Array.from({ length: 7 }, (_, i) => addDays(monday, i))
  const stepWeek = (n: number) => {
    const next = addDays(weekStart, 7 * n)
    const target = monthOf(next)
    if (target.year !== month.year || target.month !== month.month) props.onMonthChange(target)
    props.onSelectDay(next)
  }
  const isWeek = view === 'week'
  const title = isWeek ? formatWeekRange(week[0], week[6]) : formatMonth(month.year, month.month)
  const selectedEvents = selectedDay ? days.get(selectedDay) ?? [] : []
  const listDays = [...days.keys()].filter((day) => inMonth(day, month)).sort()

  return (
    <div data-part="month-grid" className="min-w-0">
      <div data-layout="phone" className="flex flex-col gap-3 lg:hidden">
        <div className="flex items-center gap-1">
          <h2 aria-live="polite" className="flex-1 text-figure">{formatMonth(month.year, month.month)}</h2>
          <Button type="button" variant="ghost" size="icon" aria-label="Önceki ay" onClick={() => props.onMonthChange(shiftMonth(month, -1))}><ChevronLeft className="size-5" /></Button>
          <Button type="button" variant="ghost" size="icon" aria-label="Sonraki ay" onClick={() => props.onMonthChange(shiftMonth(month, 1))}><ChevronRight className="size-5" /></Button>
        </div>
        <div role="grid" aria-label={formatMonth(month.year, month.month)} onKeyDown={onGridKey} className="flex flex-col gap-1">
          <div role="row" className="grid grid-cols-7 text-center text-meta text-ink-muted">
            {heads.map((head) => <span key={head} role="columnheader">{head}</span>)}
          </div>
          {chunk(cells, 7).map((row) => (
            <div key={row[0]} role="row" className="grid grid-cols-7 justify-items-center">
              {row.map((day) => {
                const count = days.get(day)?.length ?? 0
                const number = Number(day.slice(8))
                if (!inMonth(day, month)) {
                  return <span key={day} role="gridcell" aria-hidden="true" data-numeric="true" className="flex h-11 w-full max-w-11 items-center justify-center text-body text-ink-subtle tabular-nums">{number}</span>
                }
                const selected = day === selectedDay
                return (
                  <span key={day} role="gridcell" aria-selected={selected} className="flex w-full justify-center">
                    <button
                      type="button"
                      data-day={day}
                      data-today={day === today || undefined}
                      tabIndex={day === rovingDay ? 0 : -1}
                      aria-label={dayLabel(day, count)}
                      aria-pressed={selected}
                      onClick={() => pick(day)}
                      className={cn(
                        'pressable relative flex h-11 w-full max-w-11 items-center justify-center rounded-control text-body text-ink',
                        day === today && 'font-semibold text-dept-ink',
                        selected ? 'bg-ink text-on-accent' : 'hover:bg-surface-hover',
                      )}
                    >
                      <span data-numeric="true" className="tabular-nums">{number}</span>
                      {count > 0 && <span data-part="event-mark" aria-hidden="true" className={cn('absolute bottom-1.5 left-[calc(50%-8px)] h-0.5 w-4 rounded-full', selected ? 'bg-on-accent' : 'bg-dept')} />}
                    </button>
                  </span>
                )
              })}
            </div>
          ))}
        </div>
        {selectedDay && (
          <section aria-label={formatDay(selectedDay, 'weekday')} className="mt-3 flex flex-col gap-2">
            <h3 className="text-section-label text-ink-muted">{formatDay(selectedDay, 'weekday')}</h3>
            {selectedEvents.length ? <EventList events={selectedEvents} {...opens} /> : <EmptyLine text="Bu gün sınav yok." />}
          </section>
        )}
      </div>

      <div data-layout="desktop" className="hidden flex-col gap-3 lg:flex">
        <div className="flex flex-wrap items-center gap-2">
          <h2 aria-live="polite" className="mr-2 text-figure">{title}</h2>
          <Button type="button" variant="ghost" size="icon" aria-label={isWeek ? 'Önceki hafta' : 'Önceki ay'} onClick={() => (isWeek ? stepWeek(-1) : props.onMonthChange(shiftMonth(month, -1)))}><ChevronLeft /></Button>
          <Button type="button" variant="ghost" size="icon" aria-label={isWeek ? 'Sonraki hafta' : 'Sonraki ay'} onClick={() => (isWeek ? stepWeek(1) : props.onMonthChange(shiftMonth(month, 1)))}><ChevronRight /></Button>
          <Button type="button" variant="secondary" onClick={props.onToday}>Bugün</Button>
          <div role="group" aria-label="Görünüm" className="ml-auto flex gap-1 rounded-control bg-surface-sunken p-1">
            {VIEWS.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                aria-pressed={view === key}
                onClick={() => props.onViewChange(key)}
                className="h-6 rounded-tag border border-transparent px-3 text-meta font-medium text-ink-muted hover:text-ink aria-pressed:border-hairline aria-pressed:bg-surface aria-pressed:text-ink any-pointer-coarse:h-11 any-pointer-coarse:min-w-11"
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {view === 'month' && (
          <div role="grid" aria-label={title} onKeyDown={onGridKey} className="border-t border-l border-hairline">
            <div role="row" className="grid grid-cols-7">
              {heads.map((head) => <span key={head} role="columnheader" className="border-r border-b border-hairline p-2 text-meta text-ink-muted">{head}</span>)}
            </div>
            {chunk(cells, 7).map((row) => (
              <div key={row[0]} role="row" className="grid grid-cols-7">
                {row.map((day) => {
                  const list = days.get(day) ?? []
                  const own = inMonth(day, month)
                  return (
                    <div
                      key={day}
                      role="gridcell"
                      data-cell={day}
                      className={cn(
                        'flex min-h-28 min-w-0 flex-col items-stretch gap-0.5 border-r border-b border-hairline p-2',
                        day === today && 'rounded-control outline outline-1 -outline-offset-2 outline-dept',
                      )}
                    >
                      {own ? (
                        <button
                          type="button"
                          data-day={day}
                          tabIndex={day === rovingDay ? 0 : -1}
                          aria-label={dayLabel(day, list.length)}
                          aria-pressed={day === selectedDay}
                          onClick={() => pick(day)}
                          className={cn('h-6 min-w-6 self-start rounded-tag px-1 text-left text-meta font-medium text-ink hover:bg-surface-hover any-pointer-coarse:h-11 any-pointer-coarse:min-w-11', day === today && 'font-semibold text-dept-ink')}
                        >
                          <span data-numeric="true" className="tabular-nums">{Number(day.slice(8))}</span>
                        </button>
                      ) : (
                        <span aria-hidden="true" data-numeric="true" className="inline-flex h-6 items-center self-start px-1 text-meta font-medium text-ink-subtle tabular-nums">{Number(day.slice(8))}</span>
                      )}
                      {list.slice(0, MAX_BLOCKS).map((event) => (
                        <EventBlock key={event.id} event={event} {...opens}>
                          <span data-numeric="true" className="tabular-nums">{event.time}</span>
                          <span className="min-w-0 truncate">{event.label}</span>
                          {!!event.missing && <span data-slot="missing" className="basis-full text-status-pending-ink">{event.missing} eksik</span>}
                        </EventBlock>
                      ))}
                      {list.length > MAX_BLOCKS && (
                        // The rest of a busy day are in its week, where every exam has a block.
                        <button
                          type="button"
                          onClick={() => { pick(day); props.onViewChange('week') }}
                          className="self-start rounded-tag px-1.5 text-left text-section-label font-medium text-dept-ink hover:underline any-pointer-coarse:min-h-11 any-pointer-coarse:min-w-11"
                        >
                          {list.length - MAX_BLOCKS} tane daha
                        </button>
                      )}
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
        )}

        {view === 'week' && <WeekColumns week={week} days={days} today={today} {...opens} />}

        {view === 'list' && (
          <div className="mt-3 flex max-w-180 flex-col gap-10">
            {listDays.length ? (
              listDays.map((day) => (
                <section key={day} aria-label={formatDay(day, 'weekday')} className="flex flex-col gap-2">
                  <h3 className="text-section-label text-ink-muted">{formatDay(day, 'weekday')}</h3>
                  <EventList events={days.get(day)!} {...opens} />
                </section>
              ))
            ) : (
              <EmptyLine text="Bu ay sınav yok." />
            )}
          </div>
        )}
      </div>
    </div>
  )
}

type Opens = Pick<MonthGridProps, 'eventHref' | 'onOpenEvent'>

// The event's one target: a link to its record, or a button.
function EventTarget({ event, eventHref, onOpenEvent, className, style, children }: Opens & { event: MonthGridEvent; className: string; style?: React.CSSProperties; children: ReactNode }) {
  const common = {
    className,
    style,
    title: longLabel(event),
    'aria-label': longLabel(event),
    'data-part': 'event-block',
    'data-tone': event.tone ?? 'default',
    onClick: (click: MouseEvent) => onOpenEvent?.(event, click),
  }
  return eventHref ? <Link href={eventHref(event)} scroll={false} {...common}>{children}</Link> : <button type="button" {...common}>{children}</button>
}

function EventBlock({ event, children, style, positioned, ...opens }: Opens & { event: MonthGridEvent; children: ReactNode; style?: React.CSSProperties; positioned?: boolean }) {
  return (
    <EventTarget
      event={event}
      {...opens}
      style={style}
      className={cn(
        'pressable flex w-full min-w-0 flex-wrap content-start items-baseline gap-x-1 overflow-hidden rounded-tag px-2 py-0.5 text-left text-section-label font-medium any-pointer-coarse:min-h-11',
        positioned && 'absolute border border-canvas px-2 py-1',
        event.tone === 'own' ? 'bg-dept-soft text-dept-ink' : 'bg-surface-hover text-ink hover:bg-hairline',
      )}
    >
      {children}
    </EventTarget>
  )
}

function EventList({ events, ...opens }: Opens & { events: MonthGridEvent[] }) {
  return (
    <ul>
      {events.map((event) => (
        <li key={event.id} className="group/event list-none">
          <EventTarget event={event} {...opens} className="-mx-3 block rounded-control px-3 text-left text-ink transition-colors duration-150 hover:bg-surface-hover active:bg-surface-hover">
            <span className="grid grid-cols-[56px_minmax(0,1fr)] items-baseline gap-x-3 border-b border-hairline py-3.5 group-last/event:border-transparent lg:not-any-pointer-coarse:py-2.5">
              <span data-numeric="true" className="text-list-title tabular-nums">{event.time}</span>
              <span className="flex min-w-0 flex-col gap-1">
                <span title={event.title ?? event.label} className="truncate text-list-title">{event.title ?? event.label}</span>
                {(event.place || !!event.missing) && (
                  <span className="min-w-0 text-meta text-ink-muted [overflow-wrap:anywhere]">
                    {event.place}
                    {!!event.missing && <span data-slot="missing" className="font-medium text-status-pending-ink">{event.place ? ', ' : ''}{missingWords(event)}</span>}
                  </span>
                )}
              </span>
            </span>
          </EventTarget>
        </li>
      ))}
    </ul>
  )
}

// Seven day columns from 08:00 to 20:00; an exam is placed by its time and overlapping exams share the column in lanes.
function WeekColumns({ week, days, today, ...opens }: Opens & { week: string[]; days: Map<string, MonthGridEvent[]>; today: string }) {
  const hours = Array.from({ length: LAST_HOUR - FIRST_HOUR + 1 }, (_, i) => FIRST_HOUR + i)
  const height = `calc(${LAST_HOUR - FIRST_HOUR} * var(--week-hour))`
  return (
    <div className="grid grid-cols-[56px_repeat(7,minmax(0,1fr))] border-t border-l border-hairline [--week-hour:44px] any-pointer-coarse:grid-cols-[56px_repeat(7,minmax(auto,1fr))] any-pointer-coarse:overflow-x-auto any-pointer-coarse:[--week-hour:88px]">
      <span aria-hidden="true" className="border-r border-b border-hairline" />
      {week.map((day) => (
        <span key={day} className={cn('border-r border-b border-hairline p-2 text-meta text-ink-muted', day === today && 'font-semibold text-dept-ink')}>
          {formatWeekdayShort(day)} <span data-numeric="true" className="tabular-nums">{Number(day.slice(8))}</span>
        </span>
      ))}
      <div aria-hidden="true" className="relative border-r border-b border-hairline" style={{ height }}>
        {hours.map((hour, i) => (
          <span
            key={hour}
            data-numeric="true"
            className="absolute right-2 text-section-label font-normal text-ink-muted tabular-nums"
            style={{ top: i === 0 ? 2 : `calc(${i} * var(--week-hour) - ${i === hours.length - 1 ? 17 : 8}px)` }}
          >
            {String(hour).padStart(2, '0')}:00
          </span>
        ))}
      </div>
      {week.map((day) => {
        const list = days.get(day) ?? []
        const lanes: number[] = []
        const placed = list.map((event) => {
          const start = Math.max(minutes(event.time), FIRST_HOUR * 60)
          const end = Math.min(Math.max(event.endTime ? minutes(event.endTime) : minutes(event.time) + 120, start + 30), LAST_HOUR * 60)
          let lane = lanes.findIndex((busyUntil) => busyUntil <= start)
          if (lane === -1) lane = lanes.push(0) - 1
          lanes[lane] = end
          return { event, start, end, lane }
        })
        const width = 100 / Math.max(1, lanes.length)
        return (
          <div
            key={day}
            role="group"
            aria-label={dayLabel(day, list.length)}
            data-week-day={day}
            className="relative border-r border-b border-hairline bg-[linear-gradient(var(--hairline)_1px,transparent_1px)] bg-[length:100%_var(--week-hour)] any-pointer-coarse:min-w-[calc(var(--week-lanes)*2.75rem+1px)]"
            style={{ height, '--week-lanes': Math.max(1, lanes.length) } as CSSProperties}
          >
            {placed.map(({ event, start, end, lane }) => (
              <EventBlock
                key={event.id}
                event={event}
                {...opens}
                positioned
                style={{
                  top: `calc(${(start - FIRST_HOUR * 60) / 60} * var(--week-hour))`,
                  height: `calc(${(end - start) / 60} * var(--week-hour))`,
                  left: `${width * lane}%`,
                  width: `${width}%`,
                }}
              >
                <span data-numeric="true" className="tabular-nums">{event.time}</span>
                <span className="min-w-0 truncate">{event.label}</span>
                {event.title && <span className="min-w-0 basis-full truncate font-normal text-ink-muted">{courseName(event)}</span>}
                {!!event.missing && <span data-slot="missing" className="basis-full text-status-pending-ink">{event.missing} eksik</span>}
              </EventBlock>
            ))}
          </div>
        )
      })}
    </div>
  )
}
