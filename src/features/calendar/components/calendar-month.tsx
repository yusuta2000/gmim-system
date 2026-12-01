'use client'

import { usePathname, useSearchParams } from 'next/navigation'
import { MonthGrid, useDesktopPointer, type MonthGridEvent, type MonthGridView } from '@/components/design-system'
import { peekHref } from '@/components/entity/peek-address'
import { nearestEvent } from '@/features/calendar/nearest-event'
import type { CalendarExam } from '@/features/calendar/types'
import { istanbulDay } from '@/lib/format'
import { recordHref, type RecordDepartment } from '@/lib/record-links'

// The address keeps its old words (spec invariant 7): no view is the month, `view=week`, and `view=agenda` is the list.
const viewOf = (value: string | null): MonthGridView => (value === 'week' ? 'week' : value === 'agenda' || value === 'list' ? 'list' : 'month')
const viewParam = (view: MonthGridView) => (view === 'week' ? 'week' : view === 'list' ? 'agenda' : null)
const DAY = /^\d{4}-\d{2}-\d{2}$/
// A real calendar day: 2026-13-45 and 2026-02-30 match the shape but are not dates.
const isRealDay = (value: string) => {
  if (!DAY.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value)
}

function toEvent(exam: CalendarExam, viewerId: string, manager: boolean): MonthGridEvent {
  const [time, endTime] = exam.timeSlot.split(/\s*[-–]\s*/)
  return {
    id: exam.id,
    date: exam.date.slice(0, 10),
    time: time ?? exam.timeSlot,
    endTime,
    label: exam.courseCode,
    title: `${exam.courseCode} ${exam.courseName}`,
    place: exam.classroom ?? undefined,
    tone: exam.supervisors.some((row) => row.assistantId === viewerId) ? 'own' : 'default',
    // How many supervisors are missing is a manager's fact (ADR-0002); an Ar.Gör's events never carry it.
    missing: manager ? Math.max(0, exam.requiredSupervisors - exam.supervisors.length) || undefined : undefined,
  }
}

// The exams as a month, a week or a list (canvas T 09, M 04). Day, month and view live in the address (`date`, `view`),
// so back, reload and a copied link land on the same place. Without a date the calendar opens on the nearest exam.
export function CalendarMonth({ exams, viewerId, manager, linkDepartment, onReplace }: {
  exams: CalendarExam[]
  viewerId: string
  manager: boolean
  linkDepartment?: RecordDepartment
  onReplace: (changes: Record<string, string | null>) => void
}) {
  const params = useSearchParams()
  const pathname = usePathname()
  const desktop = useDesktopPointer()
  const today = istanbulDay()
  const events = exams.map((exam) => toEvent(exam, viewerId, manager))
  const asked = params.get('date')
  const selectedDay = asked && isRealDay(asked) ? asked : nearestEvent(events.map((e) => e.date), today)?.day ?? today
  const month = { year: Number(selectedDay.slice(0, 4)), month: Number(selectedDay.slice(5, 7)) }

  return (
    <MonthGrid
      month={month}
      events={events}
      selectedDay={selectedDay}
      today={today}
      view={viewOf(params.get('view'))}
      onSelectDay={(day) => onReplace({ date: day })}
      onMonthChange={(next) => {
        const prefix = `${next.year}-${String(next.month).padStart(2, '0')}-`
        const inMonth = events.map((e) => e.date).filter((d) => d.startsWith(prefix))
        onReplace({ date: nearestEvent(inMonth, today)?.day ?? `${prefix}01` })
      }}
      onToday={() => onReplace({ date: today })}
      onViewChange={(view) => onReplace({ view: viewParam(view) })}
      // On a desktop mouse the exam opens in the Peek beside the calendar; elsewhere it is its own page.
      eventHref={(event) => (desktop ? peekHref(pathname, params.toString(), { kind: 'exam', id: event.id }) : recordHref('exam', event.id, linkDepartment))}
    />
  )
}
