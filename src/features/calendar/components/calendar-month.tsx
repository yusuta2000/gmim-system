'use client'

import { usePathname, useSearchParams } from 'next/navigation'
import { MonthGrid, useDesktopPointer, type MonthGridEvent, type MonthGridEventCard, type MonthGridView } from '@/components/design-system'
import { peekHref } from '@/components/entity/peek-address'
import { ExamCardBody, LessonCardBody, TaskCardBody } from '@/features/calendar/components/event-card'
import { nearestEvent } from '@/features/calendar/nearest-event'
import { useCalendarTasks } from '@/features/calendar/queries/use-calendar'
import type { CalendarExam, CalendarTask, WeeklyScheduleEntry } from '@/features/calendar/types'
import { istanbulDay } from '@/lib/format'
import { recordHref, type RecordDepartment } from '@/lib/record-links'

// The address keeps its old words (spec invariant 7): no view is the month, `view=week`, and `view=agenda` is the list.
const viewOf = (value: string | null): MonthGridView => (value === 'week' ? 'week' : value === 'agenda' || value === 'list' ? 'list' : 'month')
const viewParam = (view: MonthGridView) => (view === 'week' ? 'week' : view === 'list' ? 'agenda' : null)
const DAY = /^\d{4}-\d{2}-\d{2}$/
const DAY_MS = 86_400_000
const addDays = (day: string, n: number) => new Date(Date.parse(day) + n * DAY_MS).toISOString().slice(0, 10)
// A real calendar day: 2026-13-45 and 2026-02-30 match the shape but are not dates.
const isRealDay = (value: string) => {
  if (!DAY.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value)
}
const splitSlot = (slot: string) => slot.split(/\s*[-–]\s*/)

function examEvent(exam: CalendarExam, viewerId: string, manager: boolean): MonthGridEvent {
  const [time, endTime] = splitSlot(exam.timeSlot)
  return {
    id: exam.id,
    kind: 'exam',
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

// A task has a day and no time: an all-day event at the top of its day (spec 2026-12-03 §1). A manager sees whose it is.
function taskEvent(task: CalendarTask, manager: boolean, person: string | null): MonthGridEvent {
  const whose = manager && !person ? `${task.assistant.name}: ` : ''
  return { id: `task:${task.id}`, kind: 'task', allDay: true, date: task.date.slice(0, 10), time: '', label: `${whose}${task.description}`, title: task.description }
}

// One person's weekly lessons on each matching day of the month (the person calendar only, spec §3).
function lessonEvents(entries: WeeklyScheduleEntry[], days: string[]): MonthGridEvent[] {
  return days.flatMap((day) => {
    const weekday = new Date(`${day}T00:00:00Z`).getUTCDay() || 7
    return entries.filter((entry) => entry.dayOfWeek === weekday).map((entry) => {
      const [time, endTime] = splitSlot(entry.timeSlot)
      return { id: `lesson:${entry.id}:${day}`, kind: 'lesson' as const, date: day, time: time ?? entry.timeSlot, endTime, label: entry.description, title: entry.description }
    })
  })
}

// The exams, tasks and (on a person calendar) lessons as a month, a week or a list (canvas T 09, M 04). Day, month and
// view live in the address (`date`, `view`), so back, reload and a copied link land on the same place. Without a date
// the calendar opens on the nearest exam. An event opens its card in place; the card's action opens the record.
export function CalendarMonth({ department, exams, schedule, person, viewerId, manager, linkDepartment, onReplace }: {
  department: string
  exams: CalendarExam[]
  schedule: WeeklyScheduleEntry[]
  // A manager's person calendar: only this person's exams, tasks and lessons.
  person: string | null
  viewerId: string
  manager: boolean
  linkDepartment?: RecordDepartment
  onReplace: (changes: Record<string, string | null>) => void
}) {
  const params = useSearchParams()
  const pathname = usePathname()
  const desktop = useDesktopPointer()
  const today = istanbulDay()
  const shown = person ? exams.filter((exam) => exam.supervisors.some((row) => row.assistantId === person)) : exams
  const examEvents = shown.map((exam) => examEvent(exam, viewerId, manager))
  const asked = params.get('date')
  const selectedDay = asked && isRealDay(asked) ? asked : nearestEvent(examEvents.map((e) => e.date), today)?.day ?? today
  const month = { year: Number(selectedDay.slice(0, 4)), month: Number(selectedDay.slice(5, 7)) }
  const first = `${selectedDay.slice(0, 7)}-01`
  const last = addDays(`${month.month === 12 ? month.year + 1 : month.year}-${String((month.month % 12) + 1).padStart(2, '0')}-01`, -1)
  // The month grid shows the days of the weeks around the month too.
  const from = addDays(first, -7)
  const to = addDays(last, 7)
  const tasks = useCalendarTasks(department, from, to, person)
  const monthDays = Array.from({ length: Number(last.slice(8)) }, (_, i) => addDays(first, i))
  const lessons = person ? lessonEvents(schedule.filter((entry) => entry.assistantId === person), monthDays) : []
  const events = [...examEvents, ...(tasks.data ?? []).map((task) => taskEvent(task, manager, person)), ...lessons]

  // On a desktop mouse a record opens in the Peek beside the calendar; elsewhere it is its own page.
  const href = (kind: 'exam' | 'task', id: string) => (desktop ? peekHref(pathname, params.toString(), { kind, id }) : recordHref(kind, id, linkDepartment))
  const cardOf = (event: MonthGridEvent): MonthGridEventCard => {
    const action = (kind: 'exam' | 'task', id: string) => ({ label: manager ? 'Düzenle' : 'Ayrıntılar', href: href(kind, id), icon: manager ? 'edit' as const : 'open' as const })
    if (event.kind === 'task') {
      const task = tasks.data?.find((item) => `task:${item.id}` === event.id)
      return { body: task ? <TaskCardBody task={task} manager={manager} /> : null, action: task ? action('task', task.id) : undefined }
    }
    if (event.kind === 'lesson') {
      const entry = schedule.find((item) => event.id.startsWith(`lesson:${item.id}:`))
      return { body: entry ? <LessonCardBody entry={entry} /> : null }
    }
    const exam = exams.find((item) => item.id === event.id)
    return { body: exam ? <ExamCardBody exam={exam} viewerId={viewerId} manager={manager} /> : null, action: action('exam', event.id) }
  }

  return (
    <>
      {tasks.isError && <p role="alert" className="mb-3 text-meta text-ink-muted">Görevler alınamadı; takvimde yalnız sınavlar görünüyor.</p>}
      <MonthGrid
        month={month}
        events={events}
        selectedDay={selectedDay}
        today={today}
        view={viewOf(params.get('view'))}
        onSelectDay={(day) => onReplace({ date: day })}
        onMonthChange={(next) => {
          const prefix = `${next.year}-${String(next.month).padStart(2, '0')}-`
          const inMonth = examEvents.map((e) => e.date).filter((d) => d.startsWith(prefix))
          onReplace({ date: nearestEvent(inMonth, today)?.day ?? `${prefix}01` })
        }}
        onToday={() => onReplace({ date: today })}
        onViewChange={(view) => onReplace({ view: viewParam(view) })}
        eventCard={cardOf}
      />
    </>
  )
}
