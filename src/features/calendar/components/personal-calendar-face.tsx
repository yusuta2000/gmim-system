'use client'

import { createPortal } from 'react-dom'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { EmptyLine, ErrorBlock, ListSkeleton, SegmentedSwitch } from '@/components/design-system'
import { Button } from '@/components/ui/button'
import type { CalendarView } from '@/features/calendar/calendar-address'
import { calendarPeriod } from '@/features/calendar/calendar-period'
import { CalendarMonth } from '@/features/calendar/components/calendar-month'
import { useExamCalendar, type ExamCalendar } from '@/features/calendar/queries/use-calendar'
import type { CalendarExam, WeeklyScheduleEntry } from '@/features/calendar/types'
import { formatDay, formatMonth, formatWeekRange, istanbulDay } from '@/lib/format'

const DAY_MS = 86_400_000
const addDays = (day: string, n: number) => new Date(Date.parse(`${day}T00:00:00Z`) + n * DAY_MS).toISOString().slice(0, 10)
const weekdayIndex = (day: string) => (new Date(`${day}T00:00:00Z`).getUTCDay() + 6) % 7
const shiftMonth = (year: number, month: number, n: number) => {
  const index = year * 12 + month - 1 + n
  const nextYear = Math.floor(index / 12)
  const nextMonth = (index % 12) + 1
  return `${nextYear}-${String(nextMonth).padStart(2, '0')}-01`
}
const VIEWS = [
  { key: 'day', label: 'Gün' },
  { key: 'week', label: 'Hafta' },
  { key: 'month', label: 'Ay' },
] as const

export type CalendarExamsFaceProps = {
  department: string
  askedDay: string | null
  view: CalendarView
  viewerId: string
  canManage: boolean
  exams: {
    data: CalendarExam[] | undefined
    isPending: boolean
    isError: boolean
    error: Error | null
    refetch: () => unknown
  }
  schedule: {
    data: WeeklyScheduleEntry[] | undefined
    isError: boolean
  }
  periodSlot?: HTMLElement | null
  viewSlot: HTMLElement | null
  onReplace: (changes: Record<string, string | null>) => void
  onEmptySlotClick?: (day: string, hour: number) => void
}

// Benim yüzü (E5-01, E5-10): olay odaklı kişisel takvim; yöneticide yalnız kendi gözetmenlik/görev/derslerini süzer.
export function PersonalCalendarFace(props: CalendarExamsFaceProps) {
  const selfPerson = props.canManage ? props.viewerId : null
  const calendar = useExamCalendar(props.department, selfPerson, props.askedDay, !props.exams.isError ? props.exams.data : undefined)
  return (
    <div data-face="benim">
      <CalendarExamsBody {...props} person={selfPerson} calendar={calendar} />
    </div>
  )
}

export function CalendarExamsBody({
  department,
  askedDay,
  person,
  calendar,
  view,
  viewerId,
  canManage,
  exams,
  schedule,
  periodSlot,
  viewSlot,
  onReplace,
  onEmptySlotClick,
}: CalendarExamsFaceProps & { person: string | null; calendar: ExamCalendar | null }) {

  if (exams.isPending) {
    const today = istanbulDay()
    const pendingPeriod = calendarPeriod(askedDay, [], today)
    const activeDay = pendingPeriod.selectedDay
    const monday = addDays(activeDay, -weekdayIndex(activeDay))
    const sunday = addDays(monday, 6)
    const isDay = view === 'day'
    const isWeek = view === 'week'
    const title = isDay
      ? formatDay(activeDay, 'weekday')
      : isWeek
        ? formatWeekRange(monday, sunday)
        : formatMonth(pendingPeriod.month.year, pendingPeriod.month.month)
    const prevLabel = isDay ? 'Önceki gün' : isWeek ? 'Önceki hafta' : 'Önceki ay'
    const nextLabel = isDay ? 'Sonraki gün' : isWeek ? 'Sonraki hafta' : 'Sonraki ay'
    const step = (dir: -1 | 1) => {
      if (isDay) onReplace({ date: addDays(activeDay, dir) })
      else if (isWeek) onReplace({ date: addDays(activeDay, 7 * dir) })
      else onReplace({ date: shiftMonth(pendingPeriod.month.year, pendingPeriod.month.month, dir) })
    }
    const periodControls = (
      <div data-part="calendar-period" className="flex shrink-0 items-center gap-1">
        <Button type="button" variant="secondary" onClick={() => onReplace({ date: today })}>Bugün</Button>
        <Button type="button" variant="ghost" size="icon" aria-label={prevLabel} onClick={() => step(-1)}>
          <ChevronLeft aria-hidden="true" />
        </Button>
        <Button type="button" variant="ghost" size="icon" aria-label={nextLabel} onClick={() => step(1)}>
          <ChevronRight aria-hidden="true" />
        </Button>
        <h2 aria-live="polite" className="ml-1 whitespace-nowrap text-list-title tabular-nums">{title}</h2>
      </div>
    )
    const viewSwitch = (
      <SegmentedSwitch
        label="Görünüm"
        options={VIEWS}
        value={view}
        onChange={(next) => onReplace({ view: next })}
        compact
        className="inline-flex shrink-0"
      />
    )
    return (
      <>
        {periodSlot && createPortal(periodControls, periodSlot)}
        {viewSlot && createPortal(viewSwitch, viewSlot)}
        {/* Without the page-head slots the controls stay above the grid while it loads (takvim uyumu spec). */}
        {(!periodSlot || !viewSlot) && (
          <div className="mb-3 flex flex-wrap items-center gap-2">
            {!periodSlot && periodControls}
            {!viewSlot && <div className="ml-auto">{viewSwitch}</div>}
          </div>
        )}
        <div role="status" aria-label="Sınavlar yükleniyor"><ListSkeleton /></div>
      </>
    )
  }
  if (exams.isError) {
    return <ErrorBlock message="Takvim yüklenemedi." onRetry={() => exams.refetch()} />
  }

  return (
    <>
      {/* K23: an Ar.Gör cannot add exams, so their empty calendar does not suggest it. Tasks still show below. */}
      {exams.data && exams.data.length === 0 && (
        <div className="mb-4">
          <EmptyLine text={canManage ? 'Henüz sınav yok. Sınav ekle ile ilk sınavı ekleyin.' : 'Size atanmış bir sınav gözetmenliği yok.'} />
        </div>
      )}
      {calendar && (
        <CalendarMonth
          department={department}
          calendar={calendar}
          schedule={schedule.data ?? []}
          person={person}
          view={view}
          viewerId={viewerId}
          manager={canManage}
          periodSlot={periodSlot}
          viewSlot={viewSlot}
          onReplace={onReplace}
          onEmptySlotClick={onEmptySlotClick}
        />
      )}
      {schedule.isError && <p role="alert" className="mt-6 text-meta">Haftalık program alınamadığı için sınav çakışmaları gösterilemiyor.</p>}
    </>
  )
}
