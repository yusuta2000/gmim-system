'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, type CSSProperties, type Dispatch, type KeyboardEvent, type MouseEvent, type ReactNode, type SetStateAction } from 'react'
import { Check, ChevronLeft, ChevronRight, Clock, X } from 'lucide-react'
import { createPortal } from 'react-dom'
import { Drawer, DrawerBackdrop, DrawerClose, DrawerContent, DrawerTitle } from '@ui-sdk/react/drawer'
import { Popover, PopoverClose, PopoverContent, PopoverTitle, PopoverTrigger } from '@ui-sdk/react/popover'
import { Button, buttonVariants } from '@/components/ui/button'
import { EmptyLine } from '@/components/design-system/empty-line'
import { SegmentedSwitch } from '@/components/design-system/segmented-switch'
import { Status } from '@/components/design-system/status'
import { formatDay, formatMonth, formatWeekdayShort, formatWeekRange } from '@/lib/format'
import { cn } from '@/lib/utils'
import { WIDE_LAYOUT } from './media'
import { useDesktopPointer } from './use-desktop-pointer'
import { useReducedMotion } from './use-reduced-motion'

export type MonthGridMonth = { year: number; month: number }
export type MonthGridView = 'day' | 'week' | 'month'

export type MonthGridEvent = {
  id: string
  // 'YYYY-MM-DD', a calendar day.
  date: string
  // 'HH:MM'; endTime sizes the block in the week view (two hours when absent). Empty for an all-day event.
  time: string
  endTime?: string
  // The short name a month cell has room for ("GEM 312E"); title is the full one ("GEM 312E Gemi Makineleri II").
  label: string
  title?: string
  place?: string
  // Missing is how many supervisors are still needed: only managers' data carries it.
  missing?: number
  // An exam (the default), a task (all day: tasks have a date, no time), a lesson of the weekly programme, or an absence.
  kind?: 'exam' | 'task' | 'lesson' | 'absence'
  // Optional viewer/person status for the block: shown as a lucide icon before the name (ADR-0042).
  status?: 'accepted' | 'pending' | 'rejected'
  allDay?: boolean
}

// What the card that opens on an event shows (spec 2026-12-03 §2): its details, and one way on to the whole record.
// The action's click may take over the navigation (it prevents the default), as a record link does (ADR-0029).
export type MonthGridEventCard = { body: ReactNode; action?: { label: string; href: string; onClick?: (click: MouseEvent<HTMLAnchorElement>) => void }; menu?: ReactNode }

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
  // When given, an event opens a card in place instead (Google Takvim's way): beside the event on a desktop layout, as
  // a bottom sheet on the phone layout. The card's action leads to the record.
  eventCard?: (event: MonthGridEvent) => MonthGridEventCard
  // The event whose record is open beside the grid (the Peek): its block is filled with the department colour.
  openEventId?: string
  // Where the desktop view switch is drawn, when the screen keeps it on its own toolbar row (a portal target). Undefined:
  // the switch sits at the end of the month row. Null: the slot is not in the page yet.
  viewSlot?: HTMLElement | null
  // Called when an empty hour slot is clicked in the week or day time grid (e.g. Ar.Gör "Görev bildir" with date prefilled).
  onEmptySlotClick?: (day: string, hour: number) => void
}

const VIEWS: { key: MonthGridView; label: string }[] = [
  { key: 'day', label: 'Gün' },
  { key: 'week', label: 'Hafta' },
  { key: 'month', label: 'Ay' },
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
  // All-day events (empty time) come first, as the top row of their day.
  for (const list of days.values()) list.sort((a, b) => a.time.localeCompare(b.time))
  return days
}

// The name under the code in a week block: the title without the code it starts with.
const courseName = (event: MonthGridEvent) => (event.title?.startsWith(`${event.label} `) ? event.title.slice(event.label.length + 1) : event.title)
const missingWords = (event: MonthGridEvent) => (event.missing ? `${event.missing} gözetmen eksik` : '')
const STATUS_WORDS: Record<NonNullable<MonthGridEvent['status']>, string> = {
  accepted: 'kabul etti',
  pending: 'yanıt bekliyor',
  rejected: 'reddetti',
}
const longLabel = (event: MonthGridEvent) => [
  event.allDay ? `Tüm gün ${event.title ?? event.label}` : `${event.time} ${event.title ?? event.label}`,
  event.status ? STATUS_WORDS[event.status] : '',
  missingWords(event),
].filter(Boolean).join(', ')
const KIND_WORDS = [['exam', 'sınav'], ['task', 'görev'], ['lesson', 'ders'], ['absence', 'yokluk']] as const
const dayLabel = (day: string, list: MonthGridEvent[]) => [
  formatDay(day, 'weekday'),
  ...KIND_WORDS.map(([kind, word]) => [list.filter((event) => (event.kind ?? 'exam') === kind).length, word] as const).filter(([n]) => n).map(([n, word]) => `${n} ${word}`),
].join(', ')
const blockTone = (event: MonthGridEvent) =>
  event.kind === 'task' ? 'bg-kind-task-bg text-kind-task-ink hover:ring-1 hover:ring-hairline-strong'
    : event.kind === 'lesson' ? 'bg-kind-lesson-bg text-kind-lesson-ink hover:ring-1 hover:ring-hairline-strong'
      : event.kind === 'absence' ? 'bg-kind-absence-hatch text-kind-absence-ink hover:ring-1 hover:ring-hairline-strong'
        : 'bg-kind-exam-bg text-kind-exam-ink hover:ring-1 hover:ring-hairline-strong'

function EventStatusIcon({ status }: { status?: MonthGridEvent['status'] }) {
  if (!status) return null
  if (status === 'accepted') {
    return <span data-status-icon="accepted" aria-hidden="true" className="inline-flex shrink-0 self-center text-status-approved-ink"><Check className="size-3" /></span>
  }
  if (status === 'pending') {
    return <span data-status-icon="pending" aria-hidden="true" className="inline-flex shrink-0 self-center text-status-pending-ink"><Clock className="size-3" /></span>
  }
  return <span data-status-icon="rejected" aria-hidden="true" className="inline-flex shrink-0 self-center text-status-rejected-ink"><X className="size-3" /></span>
}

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
  const activeDay = selectedDay && inMonth(selectedDay, month) ? selectedDay : inMonth(today, month) ? today : firstOf(month)
  const monday = addDays(activeDay, -weekdayIndex(activeDay))
  const week = Array.from({ length: 7 }, (_, i) => addDays(monday, i))
  const selectedEvents = selectedDay ? days.get(selectedDay) ?? [] : []

  // Which event's card is open, and on which layout ('desktop:<id>' or 'phone:<id>'): both layouts are drawn.
  const [cardKey, setCardKey] = useState<string | null>(null)
  // The card belongs to the view, month and day it opened in, and to its event's block: when either goes (a month cell
  // shows three blocks, so fresh data can push one out), it closes. A card left open with no block would open again
  // when the block comes back.
  const place = `${view}|${month.year}-${month.month}|${selectedDay}`
  const [cardPlace, setCardPlace] = useState(place)
  if (cardPlace !== place) {
    setCardPlace(place)
    if (cardKey) setCardKey(null)
  } else if (cardKey) {
    const drawn = cardKey.startsWith('phone:') ? selectedEvents
      : view === 'month' ? cells.flatMap((day) => (days.get(day) ?? []).slice(0, MAX_BLOCKS))
        : view === 'week' ? week.flatMap((day) => days.get(day) ?? [])
          : week.filter((day) => day >= activeDay).flatMap((day) => days.get(day) ?? [])
    if (!drawn.some((event) => cardKey.endsWith(`:${event.id}`))) setCardKey(null)
  }
  const root = useRef<HTMLDivElement>(null)
  // A desktop card whose block went away took focus with it: give it to that day, on the layout on screen.
  const cardDay = useRef<string | null>(null)
  useEffect(() => {
    if (cardKey?.startsWith('desktop:')) {
      cardDay.current = events.find((event) => cardKey === `desktop:${event.id}`)?.date ?? null
      return
    }
    const day = cardDay.current
    cardDay.current = null
    if (day && (!document.activeElement || document.activeElement === document.body)) focusTarget(root.current, day)?.focus()
  }, [cardKey, events])
  const opener = useRef<HTMLElement | null>(null)
  const opens: Opens = { eventHref: props.eventHref, onOpenEvent: props.onOpenEvent, eventCard: props.eventCard, openEventId: props.openEventId, cardKey, setCardKey, openerRef: opener }
  const phoneEvent = props.eventCard && cardKey?.startsWith('phone:') ? events.find((event) => `phone:${event.id}` === cardKey) : undefined
  const phoneCard = phoneEvent && props.eventCard ? { event: phoneEvent, card: props.eventCard(phoneEvent) } : undefined
  const closeSheet = () => setCardKey((now) => (now?.startsWith('phone:') ? null : now))
  // The sheet keeps its event and card until it has left the screen, so its title and body stay during the exit, even
  // when the record itself is gone.
  const [shown, setShown] = useState<{ event: MonthGridEvent; card: MonthGridEventCard } | null>(null)
  if (phoneCard && phoneCard.event !== shown?.event) setShown(phoneCard)
  const sheet = phoneCard ?? shown
  const reduced = useReducedMotion()
  // Crossing 1024px swaps the layout under an open card: close it.
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return
    const list = window.matchMedia(WIDE_LAYOUT)
    const close = () => setCardKey(null)
    list.addEventListener('change', close)
    return () => list.removeEventListener('change', close)
  }, [])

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

  const stepDay = (n: number) => {
    const next = addDays(activeDay, n)
    const target = monthOf(next)
    if (target.year !== month.year || target.month !== month.month) props.onMonthChange(target)
    props.onSelectDay(next)
  }
  const stepWeek = (n: number) => {
    const next = addDays(activeDay, 7 * n)
    const target = monthOf(next)
    if (target.year !== month.year || target.month !== month.month) props.onMonthChange(target)
    props.onSelectDay(next)
  }
  const isDay = view === 'day'
  const isWeek = view === 'week'
  const title = isDay ? formatDay(activeDay, 'weekday') : isWeek ? formatWeekRange(week[0], week[6]) : formatMonth(month.year, month.month)
  const prevLabel = isDay ? 'Önceki gün' : isWeek ? 'Önceki hafta' : 'Önceki ay'
  const nextLabel = isDay ? 'Sonraki gün' : isWeek ? 'Sonraki hafta' : 'Sonraki ay'
  const viewSwitch = <SegmentedSwitch label="Görünüm" options={VIEWS} value={view} onChange={props.onViewChange} compact className={props.viewSlot === undefined ? 'ml-auto' : undefined} />

  return (
    <div ref={root} data-part="month-grid" className="min-w-0">
      <div data-layout="phone" className="flex flex-col gap-3 lg:hidden">
        <div className="flex items-center gap-1">
          <h2 aria-live="polite" className="flex-1 text-figure">{formatMonth(month.year, month.month)}</h2>
          <Button type="button" variant="ghost" size="icon" aria-label="Önceki ay" onClick={() => props.onMonthChange(shiftMonth(month, -1))}><ChevronLeft className="size-5" /></Button>
          <Button type="button" variant="ghost" size="icon" aria-label="Sonraki ay" onClick={() => props.onMonthChange(shiftMonth(month, 1))}><ChevronRight className="size-5" /></Button>
        </div>
        <div role="grid" aria-label={formatMonth(month.year, month.month)} onKeyDown={onGridKey} className="flex flex-col gap-1">
          <div role="row" className="grid grid-cols-7 text-center text-meta">
            {heads.map((head) => <span key={head} role="columnheader">{head}</span>)}
          </div>
          {chunk(cells, 7).map((row) => (
            <div key={row[0]} role="row" className="grid grid-cols-7 justify-items-center">
              {row.map((day) => {
                const list = days.get(day) ?? []
                const count = list.length
                const number = Number(day.slice(8))
                if (!inMonth(day, month)) {
                  return <span key={day} role="gridcell" aria-hidden="true" data-numeric="true" className="flex h-11 w-full max-w-11 items-center justify-center text-body text-ink-muted tabular-nums">{number}</span>
                }
                const selected = day === selectedDay
                return (
                  <span key={day} role="gridcell" aria-selected={selected} className="flex w-full justify-center">
                    <button
                      type="button"
                      data-day={day}
                      data-today={day === today || undefined}
                      tabIndex={day === rovingDay ? 0 : -1}
                      aria-label={dayLabel(day, list)}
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
            <h3 className="text-section-label">{formatDay(selectedDay, 'weekday')}</h3>
            {selectedEvents.length ? <EventList events={selectedEvents} layout="phone" {...opens} /> : <EmptyLine text="Bu gün iş yok" />}
          </section>
        )}
      </div>

      <div data-layout="desktop" className="hidden flex-col gap-3 lg:flex">
        <div className="flex flex-wrap items-center gap-2">
          <h2 aria-live="polite" className="mr-2 text-figure">{title}</h2>
          <Button type="button" variant="ghost" size="icon" aria-label={prevLabel} onClick={() => (isDay ? stepDay(-1) : isWeek ? stepWeek(-1) : props.onMonthChange(shiftMonth(month, -1)))}><ChevronLeft /></Button>
          <Button type="button" variant="ghost" size="icon" aria-label={nextLabel} onClick={() => (isDay ? stepDay(1) : isWeek ? stepWeek(1) : props.onMonthChange(shiftMonth(month, 1)))}><ChevronRight /></Button>
          <Button type="button" variant="secondary" onClick={props.onToday}>Bugün</Button>
          {props.viewSlot === undefined ? viewSwitch : props.viewSlot && createPortal(viewSwitch, props.viewSlot)}
        </div>

        {view === 'month' && (
          <div role="grid" aria-label={title} onKeyDown={onGridKey} className="border-t border-l border-hairline">
            <div role="row" className="grid grid-cols-7">
              {heads.map((head) => <span key={head} role="columnheader" className="border-r border-b border-hairline p-2 text-meta">{head}</span>)}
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
                        day === today && 'outline outline-1 -outline-offset-2 outline-dept',
                      )}
                    >
                      {own ? (
                        <button
                          type="button"
                          data-day={day}
                          tabIndex={day === rovingDay ? 0 : -1}
                          aria-label={dayLabel(day, list)}
                          aria-pressed={day === selectedDay}
                          onClick={() => pick(day)}
                          className={cn('h-6 min-w-6 self-start rounded-control px-1 text-left text-list-title hover:bg-surface-hover hover-instant any-pointer-coarse:h-11 any-pointer-coarse:min-w-11', day === today && 'font-semibold text-dept-ink')}
                        >
                          <span data-numeric="true" className="tabular-nums">{Number(day.slice(8))}</span>
                        </button>
                      ) : (
                        <span aria-hidden="true" data-numeric="true" className="inline-flex h-6 items-center self-start px-1 text-list-title text-ink-muted tabular-nums">{Number(day.slice(8))}</span>
                      )}
                      {list.slice(0, MAX_BLOCKS).map((event) => (
                        <EventBlock key={event.id} event={event} layout="desktop" {...opens}>
                          {!event.allDay && <span data-numeric="true" className="tabular-nums">{event.time}</span>}
                          <EventStatusIcon status={event.status} />
                          <span className="min-w-0 truncate">{event.label}</span>
                          {!!event.missing && <Status status="pending" variant="text" slot="missing" label={`${event.missing} eksik`} className="basis-full" />}
                        </EventBlock>
                      ))}
                      {list.length > MAX_BLOCKS && (
                        // The rest of a busy day are in its week, where every exam has a block.
                        <button
                          type="button"
                          onClick={() => { pick(day); props.onViewChange('week') }}
                          className="self-start rounded-control px-1.5 text-left text-section-label text-dept-ink hover:underline any-pointer-coarse:min-h-11 any-pointer-coarse:min-w-11"
                        >
                          +{list.length - MAX_BLOCKS} daha
                        </button>
                      )}
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
        )}

        {view === 'week' && <WeekColumns week={week} days={days} today={today} onEmptySlotClick={props.onEmptySlotClick} {...opens} />}

        {view === 'day' && <DayColumns day={activeDay} week={week} days={days} onEmptySlotClick={props.onEmptySlotClick} {...opens} />}
      </div>

      {props.eventCard && (
        <Drawer
          // ui-sdk 0.1.0-beta.23: the scroll-snap driver (the touch default) slides even with reduced motion; the pointer
          // driver fades as its docs say.
          driver={reduced ? 'pointer' : 'auto'}
          open={!!phoneCard}
          onOpenChange={(open) => { if (!open) closeSheet() }}
          onOpenChangeComplete={(open) => { if (!open) setShown(null) }}
        >
          <DrawerBackdrop className="bg-scrim" />
          <DrawerContent
            data-sheet=""
            data-state={phoneCard ? 'open' : 'closed'}
            finalFocus={() => (opener.current && onScreen(opener.current) ? opener.current : focusTarget(root.current, sheet?.event.date))}
            className="flex max-h-[85dvh] flex-col rounded-t-panel bg-surface pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)] text-body shadow-float outline-hidden"
          >
            {sheet && <EventSheet event={sheet.event} card={sheet.card} onLeave={closeSheet} />}
          </DrawerContent>
        </Drawer>
      )}
    </div>
  )
}

// Hidden layouts are display: none (lg:hidden, hidden lg:flex), which checkVisibility sees.
const onScreen = (el: HTMLElement) => el.isConnected && el.checkVisibility?.() !== false
// Where focus goes when the element that had it is gone or hidden: that day's button on the layout on screen, else the
// grid's day in the tab order, else the view switch.
const focusTarget = (root: HTMLElement | null, day?: string | null) =>
  [day && `[data-day="${day}"]`, '[data-day][tabindex="0"]', '[aria-label="Görünüm"] [aria-pressed="true"]']
    .flatMap((selector) => (selector && root ? [...root.querySelectorAll<HTMLElement>(selector)] : []))
    .find(onScreen) ?? null

type Opens = Pick<MonthGridProps, 'eventHref' | 'onOpenEvent' | 'eventCard' | 'openEventId'> & {
  cardKey?: string | null
  setCardKey?: Dispatch<SetStateAction<string | null>>
  // The event button the phone sheet was opened from: the sheet gives focus back to it.
  openerRef?: { current: HTMLElement | null }
}
type Layout = 'desktop' | 'phone'

// The event's one target: a button that opens its card, a link to its record, or a button.
function EventTarget({ event, eventHref, onOpenEvent, eventCard, openEventId, cardKey, setCardKey, openerRef, layout, className, style, children }: Opens & { event: MonthGridEvent; layout: Layout; className: string; style?: React.CSSProperties; children: ReactNode }) {
  const common = {
    className,
    style,
    title: longLabel(event),
    'aria-label': longLabel(event),
    'data-part': 'event-block',
    'data-kind': event.kind ?? 'exam',
    'data-status': event.status,
    'data-open': openEventId === event.id ? 'true' : undefined,
    // Coming back from the record its card opened, focus returns to the event (ADR-0029 madde 6).
    'data-record-focus': `event:${event.id}`,
  }
  if (eventCard && setCardKey) {
    const key = `${layout}:${event.id}`
    if (layout === 'phone') {
      return <button type="button" aria-haspopup="dialog" {...common} onClick={(click) => { if (openerRef) openerRef.current = click.currentTarget; setCardKey(key) }}>{children}</button>
    }
    return (
      <EventCardPopover event={event} card={eventCard(event)} open={cardKey === key} cardKey={key} setCardKey={setCardKey} trigger={<button type="button" {...common} />}>
        {children}
      </EventCardPopover>
    )
  }
  const onClick = (click: MouseEvent) => onOpenEvent?.(event, click)
  return eventHref ? <Link href={eventHref(event)} scroll={false} {...common} onClick={onClick}>{children}</Link> : <button type="button" {...common} onClick={onClick}>{children}</button>
}

// Google Takvim's event card (spec 2026-12-03 §2): it grows out of the event, the actions sit at the top right, Escape
// and a press outside close it and focus goes back to the event. ui-sdk's Popover gives the placement, dismissal and focus.
function EventCardPopover({ event, card, open, cardKey, setCardKey, trigger, children }: {
  event: MonthGridEvent
  card: MonthGridEventCard
  open: boolean
  cardKey: string
  setCardKey: Dispatch<SetStateAction<string | null>>
  trigger: React.ReactElement
  children: ReactNode
}) {
  // Desktop layers open and close at once (ADR-0017 4-K1); a tablet finger keeps the short fade.
  const desktop = useDesktopPointer()
  // Leaving the card (a link, or a press on another event) is the app's own state: the card goes at once, with no exit
  // movement, and focus is left where the person put it (the Peek takes it; the other event has it).
  const [leaving, setLeaving] = useState(false)
  const close = () => setCardKey((now) => (now === cardKey ? null : now))
  return (
    <Popover
      open={open}
      onOpenChange={(next, details) => {
        if (next) {
          setLeaving(false)
          setCardKey(cardKey)
          return
        }
        if (details.reason === 'outside-press' && (details.event?.target as Element | null)?.closest?.('[data-part="event-block"]')) setLeaving(true)
        close()
      }}
      onOpenChangeComplete={(next) => { if (!next) setLeaving(false) }}
    >
      <PopoverTrigger render={trigger}>{children}</PopoverTrigger>
      <PopoverContent
        data-part="event-card"
        data-instant={leaving || desktop || undefined}
        side="right"
        align="start"
        sideOffset={8}
        collisionPadding={16}
        finalFocus={leaving ? 'none' : 'trigger'}
        onClick={(click) => {
          const link = (click.target as Element).closest('a[href]')
          if (!link || click.button !== 0 || click.metaKey || click.ctrlKey || click.shiftKey || click.altKey) return
          setLeaving(true)
          close()
        }}
        className="z-50 flex w-(--preview-w) max-w-[calc(100vw-2rem)] origin-(--transform-origin) flex-col gap-1 surface-float p-0 pb-5 text-body outline-hidden transition-[opacity,scale] duration-(--dur-micro) ease-(--ease-out) data-ending-style:scale-97 data-ending-style:opacity-0 data-ending-style:duration-(--dur-press) data-starting-style:scale-97 data-starting-style:opacity-0 data-instant:transition-none motion-reduce:transition-[opacity] motion-reduce:data-ending-style:scale-100 motion-reduce:data-starting-style:scale-100"
      >
        <div className="flex items-center justify-end gap-1 px-2 pt-2">
          {card.menu}
          {card.action && (
            // Going on to the record closes the card: the record opens beside the calendar or as its own page.
            <PopoverClose
              render={<Link href={card.action.href} scroll={false} onClick={card.action.onClick} className={cn(buttonVariants({ variant: 'secondary' }), 'lg:not-any-pointer-coarse:min-h-7')} />}
            >
              {card.action.label}
            </PopoverClose>
          )}
          <PopoverClose aria-label="Kapat" title="Kapat" className={cardIconButton}><X aria-hidden="true" /></PopoverClose>
        </div>
        <div className="grid grid-cols-[12px_minmax(0,1fr)] gap-x-4 px-5">
          <span aria-hidden="true" className={cn('mt-2 size-3 rounded-control', swatch(event))} />
          <div className="flex min-w-0 flex-col gap-3">
            <PopoverTitle className="text-focus-title [overflow-wrap:anywhere]">{event.title ?? event.label}</PopoverTitle>
            {card.body}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}

// The same card on the phone, inside the bottom sheet (ui-sdk's Drawer drags, fades and returns focus itself): a handle
// to look at, the title and Kapat, the body that scrolls, and the action last, within thumb's reach.
// Next's Link prevents the click's default to navigate in place, and a prevented click does not close a ui-sdk part: the
// action closes the sheet through the app's state as well.
function EventSheet({ event, card, onLeave }: { event: MonthGridEvent; card: MonthGridEventCard; onLeave: () => void }) {
  return (
    <>
      <div aria-hidden="true" className="mx-auto mt-2 h-1 w-9 shrink-0 rounded-full bg-hairline-strong" />
      <div className="flex shrink-0 items-start gap-2 px-5 pt-2">
        <DrawerTitle className="min-w-0 flex-1 pt-2 text-focus-title [overflow-wrap:anywhere]">{event.title ?? event.label}</DrawerTitle>
        {card.menu}
        <DrawerClose className={cn(buttonVariants({ variant: 'ghost' }), '-mr-3 min-h-[var(--control-h)] px-3 text-ink-muted hover:text-ink')}>Kapat</DrawerClose>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-3">{card.body}</div>
      <div className="shrink-0 px-5 pt-2 pb-[calc(1rem+env(safe-area-inset-bottom))]">
        {card.action && (
          <DrawerClose render={<Link href={card.action.href} scroll={false} onClick={(click) => { onLeave(); card.action?.onClick?.(click) }} className={cn(buttonVariants({ variant: 'secondary' }), 'min-h-[var(--control-h)]')} />}>{card.action.label}</DrawerClose>
        )}
      </div>
    </>
  )
}

const cardIconButton = cn(buttonVariants({ variant: 'ghost', size: 'icon' }), 'text-ink-muted hover:text-ink')

const swatch = (event: MonthGridEvent) =>
  event.kind === 'task' ? 'bg-kind-task-ink'
    : event.kind === 'lesson' ? 'bg-kind-lesson-ink'
      : event.kind === 'absence' ? 'bg-kind-absence-hatch border border-kind-absence-ink'
        : 'bg-kind-exam-ink'

function EventBlock({ event, children, style, positioned, ...opens }: Opens & { event: MonthGridEvent; layout: Layout; children: ReactNode; style?: React.CSSProperties; positioned?: boolean }) {
  return (
    <EventTarget
      event={event}
      {...opens}
      style={style}
      className={cn(
        'pressable flex w-full min-w-0 flex-wrap content-start items-baseline gap-x-1 overflow-hidden rounded-control px-2 py-0.5 text-left text-section-label any-pointer-coarse:min-h-11',
        positioned && 'absolute z-10 border border-canvas px-2 py-1',
        event.id === opens.openEventId ? 'bg-surface-selected text-ink ring-2 ring-ring ring-offset-1 ring-offset-canvas' : blockTone(event),
      )}
    >
      {children}
    </EventTarget>
  )
}

function EventList({ events, ...opens }: Opens & { events: MonthGridEvent[]; layout: Layout }) {
  return (
    <ul>
      {events.map((event) => (
        <li key={event.id} className="group/event list-none">
          <EventTarget event={event} {...opens} className="-mx-3 block w-[calc(100%+1.5rem)] rounded-control px-3 text-left text-ink hover-instant hover:bg-surface-hover active:bg-surface-hover data-open:bg-surface-selected data-open:ring-2 data-open:ring-ring">
            <span className="grid grid-cols-[56px_minmax(0,1fr)] items-baseline gap-x-3 border-b border-hairline py-3.5 group-last/event:border-transparent lg:not-any-pointer-coarse:py-2.5">
              {event.allDay
                ? <span className="text-meta">Tüm gün</span>
                : <span data-numeric="true" className="text-list-title tabular-nums">{event.time}</span>}
              <span className="flex min-w-0 flex-col gap-1">
                <span title={event.title ?? event.label} className="flex min-w-0 items-center gap-1.5 text-list-title">
                  <EventStatusIcon status={event.status} />
                  <span className="min-w-0 truncate">{event.title ?? event.label}</span>
                </span>
                {(event.place || !!event.missing) && (
                  <span className="min-w-0 text-meta [overflow-wrap:anywhere]">
                    {event.place}
                    {!!event.missing && <>{event.place ? ', ' : ''}<Status status="pending" variant="text" slot="missing" label={missingWords(event)} /></>}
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

const HOURS = Array.from({ length: LAST_HOUR - FIRST_HOUR + 1 }, (_, i) => FIRST_HOUR + i)
const SLOT_HOURS = Array.from({ length: LAST_HOUR - FIRST_HOUR }, (_, i) => FIRST_HOUR + i)
const GRID_HEIGHT = `calc(${LAST_HOUR - FIRST_HOUR} * var(--week-hour))`

function placeTimedEvents(list: MonthGridEvent[]) {
  const lanes: number[] = []
  const placed = list.filter((event) => !event.allDay).map((event) => {
    const start = Math.max(minutes(event.time), FIRST_HOUR * 60)
    const end = Math.min(Math.max(event.endTime ? minutes(event.endTime) : minutes(event.time) + 120, start + 30), LAST_HOUR * 60)
    let lane = lanes.findIndex((busyUntil) => busyUntil <= start)
    if (lane === -1) lane = lanes.push(0) - 1
    lanes[lane] = end
    return { event, start, end, lane }
  })
  return { placed, laneCount: Math.max(1, lanes.length) }
}

function HourAxis() {
  return (
    <div aria-hidden="true" className="relative border-r border-b border-hairline" style={{ height: GRID_HEIGHT }}>
      {HOURS.map((hour, i) => (
        <span
          key={hour}
          data-numeric="true"
          className="absolute right-2 text-section-label font-normal tabular-nums"
          style={{ top: i === 0 ? 2 : `calc(${i} * var(--week-hour) - ${i === HOURS.length - 1 ? 17 : 8}px)` }}
        >
          {String(hour).padStart(2, '0')}:00
        </span>
      ))}
    </div>
  )
}

function EmptyHourSlots({ day, onEmptySlotClick }: { day: string; onEmptySlotClick?: (day: string, hour: number) => void }) {
  if (!onEmptySlotClick) return null
  const labelDay = formatDay(day, 'weekday')
  return (
    <>
      {SLOT_HOURS.map((hour, i) => {
        const hh = `${String(hour).padStart(2, '0')}:00`
        return (
          <button
            key={hour}
            type="button"
            data-empty-slot={`${day}T${hh}`}
            aria-label={`${labelDay} ${hh} için görev bildir`}
            onClick={() => onEmptySlotClick(day, hour)}
            style={{ top: `calc(${i} * var(--week-hour))`, height: 'var(--week-hour)' }}
            className="absolute inset-x-0 z-0 cursor-pointer border-0 bg-transparent hover:bg-surface-hover/60 focus-visible:z-20 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
          />
        )
      })}
    </>
  )
}

// Seven day columns from 08:00 to 20:00; an exam is placed by its time and overlapping exams share the column in lanes.
// Weekend columns (Sat/Sun) are narrower with a muted surface when empty, expanding when they carry events.
function WeekColumns({ week, days, today, onEmptySlotClick, ...opens }: Opens & {
  week: string[]
  days: Map<string, MonthGridEvent[]>
  today: string
  onEmptySlotClick?: (day: string, hour: number) => void
}) {
  const satBusy = (days.get(week[5])?.length ?? 0) > 0
  const sunBusy = (days.get(week[6])?.length ?? 0) > 0
  const gridTemplateColumns = `56px repeat(5, minmax(0, 1fr)) ${satBusy ? 'minmax(0, 1fr)' : 'minmax(4.5rem, 0.55fr)'} ${sunBusy ? 'minmax(0, 1fr)' : 'minmax(4.5rem, 0.55fr)'}`

  return (
    <div
      style={{ gridTemplateColumns }}
      className="grid border-t border-l border-hairline [--week-hour:44px] any-pointer-coarse:overflow-x-auto any-pointer-coarse:[--week-hour:88px]"
    >
      <span aria-hidden="true" className="border-r border-b border-hairline" />
      {week.map((day, index) => {
        const weekend = index >= 5
        return (
          <span
            key={day}
            data-weekend={weekend ? 'true' : undefined}
            className={cn(
              'border-r border-b border-hairline p-2 text-meta',
              weekend && 'bg-surface-sunken/50',
              day === today && 'font-semibold text-dept-ink',
            )}
          >
            {formatWeekdayShort(day)} <span data-numeric="true" className="tabular-nums">{Number(day.slice(8))}</span>
          </span>
        )
      })}
      <span className="border-r border-b border-hairline p-2 text-right text-section-label font-normal">Tüm gün</span>
      {week.map((day, index) => {
        const weekend = index >= 5
        return (
          <div
            key={day}
            data-all-day={day}
            data-weekend={weekend ? 'true' : undefined}
            className={cn('flex min-h-8 min-w-0 flex-col gap-0.5 border-r border-b border-hairline p-1', weekend && 'bg-surface-sunken/50')}
          >
            {(days.get(day) ?? []).filter((event) => event.allDay).map((event) => (
              <EventBlock key={event.id} event={event} layout="desktop" {...opens}>
                <EventStatusIcon status={event.status} />
                <span className="min-w-0 truncate">{event.label}</span>
              </EventBlock>
            ))}
          </div>
        )
      })}
      <HourAxis />
      {week.map((day, index) => {
        const weekend = index >= 5
        const list = days.get(day) ?? []
        const { placed, laneCount } = placeTimedEvents(list)
        const width = 100 / laneCount
        return (
          <div
            key={day}
            role="group"
            aria-label={dayLabel(day, list)}
            data-week-day={day}
            data-weekend={weekend ? 'true' : undefined}
            data-weekend-busy={weekend && list.length > 0 ? 'true' : undefined}
            className={cn(
              'relative border-r border-b border-hairline bg-[linear-gradient(var(--hairline)_1px,transparent_1px)] bg-[length:100%_var(--week-hour)] any-pointer-coarse:min-w-[calc(var(--week-lanes)*2.75rem+1px)]',
              weekend && 'bg-surface-sunken/50',
            )}
            style={{ height: GRID_HEIGHT, '--week-lanes': laneCount } as CSSProperties}
          >
            <EmptyHourSlots day={day} onEmptySlotClick={onEmptySlotClick} />
            {placed.map(({ event, start, end, lane }) => (
              <EventBlock
                key={event.id}
                event={event}
                layout="desktop"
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
                <EventStatusIcon status={event.status} />
                <span className="min-w-0 truncate">{event.label}</span>
                {event.title && <span className="min-w-0 basis-full truncate font-normal">{courseName(event)}</span>}
                {!!event.missing && <Status status="pending" variant="text" slot="missing" label={`${event.missing} eksik`} className="basis-full" />}
              </EventBlock>
            ))}
          </div>
        )
      })}
    </div>
  )
}

// Single-day hourly grid (Tüm gün + 08:00–20:00) beside the "Bu hafta önümde" upcoming list (E5-10, ADR-0042).
function DayColumns({ day, week, days, onEmptySlotClick, ...opens }: Opens & {
  day: string
  week: string[]
  days: Map<string, MonthGridEvent[]>
  onEmptySlotClick?: (day: string, hour: number) => void
}) {
  const list = days.get(day) ?? []
  const allDayEvents = list.filter((event) => event.allDay)
  const { placed, laneCount } = placeTimedEvents(list)
  const width = 100 / laneCount
  const aheadDays = week.filter((candidate) => candidate >= day && (days.get(candidate)?.length ?? 0) > 0)

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_18rem] xl:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="flex min-w-0 flex-col gap-3">
        {list.length === 0 && <EmptyLine text="Bu gün iş yok" />}
        <div className="grid grid-cols-[56px_minmax(0,1fr)] border-t border-l border-hairline [--week-hour:44px] any-pointer-coarse:[--week-hour:88px]">
          <span className="border-r border-b border-hairline p-2 text-right text-section-label font-normal">Tüm gün</span>
          <div data-all-day={day} className="flex min-h-8 min-w-0 flex-col gap-0.5 border-r border-b border-hairline p-1">
            {allDayEvents.map((event) => (
              <EventBlock key={event.id} event={event} layout="desktop" {...opens}>
                <EventStatusIcon status={event.status} />
                <span className="min-w-0 truncate">{event.label}</span>
              </EventBlock>
            ))}
          </div>
          <HourAxis />
          <div
            role="group"
            aria-label={dayLabel(day, list)}
            data-day-column={day}
            className="relative border-r border-b border-hairline bg-[linear-gradient(var(--hairline)_1px,transparent_1px)] bg-[length:100%_var(--week-hour)]"
            style={{ height: GRID_HEIGHT, '--week-lanes': laneCount } as CSSProperties}
          >
            <EmptyHourSlots day={day} onEmptySlotClick={onEmptySlotClick} />
            {placed.map(({ event, start, end, lane }) => (
              <EventBlock
                key={event.id}
                event={event}
                layout="desktop"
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
                <EventStatusIcon status={event.status} />
                <span className="min-w-0 truncate">{event.label}</span>
                {event.title && <span className="min-w-0 basis-full truncate font-normal">{courseName(event)}</span>}
                {!!event.missing && <Status status="pending" variant="text" slot="missing" label={`${event.missing} eksik`} className="basis-full" />}
              </EventBlock>
            ))}
          </div>
        </div>
      </div>

      <aside aria-label="Bu hafta önümde" className="flex min-w-0 flex-col gap-4 border-t border-hairline pt-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-5">
        <h3 className="text-section-label">Bu hafta önümde</h3>
        {aheadDays.length > 0 ? (
          <div className="flex flex-col gap-4">
            {aheadDays.map((aheadDay) => (
              <section key={aheadDay} aria-label={formatDay(aheadDay, 'weekday')} className="flex flex-col gap-1.5">
                <h4 className="text-meta text-ink-muted">{formatDay(aheadDay, 'weekday')}</h4>
                <EventList events={days.get(aheadDay)!} layout="desktop" {...opens} />
              </section>
            ))}
          </div>
        ) : (
          <EmptyLine text="Bu gün iş yok" />
        )}
      </aside>
    </div>
  )
}
