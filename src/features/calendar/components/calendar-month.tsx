'use client'

import { useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { MonthGrid, RecordMenu, type MonthGridEvent, type MonthGridEventCard } from '@/components/design-system'
import { openRecordOf } from '@/components/entity/open-record-address'
import { useRecordLink } from '@/components/entity/record-navigation-context'
import { monthGridViewParam, toMonthGridView, type CalendarView } from '@/features/calendar/calendar-address'
import { taskCalendarStatus } from '@/features/calendar/calendar-board'
import { ExamCardBody, LessonCardBody, TaskCardBody } from '@/features/calendar/components/event-card'
import { LessonDeleteDialog, type LessonDeleteTarget } from '@/features/calendar/components/lesson-delete-dialog'
import { nearestEvent } from '@/features/calendar/nearest-event'
import type { ExamCalendar } from '@/features/calendar/queries/use-calendar'
import type { CalendarExam, CalendarTask, WeeklyScheduleEntry } from '@/features/calendar/types'
import { formatTimeSlot } from '@/lib/format'

const splitSlot = (slot: string) => slot.split(/\s*[-–]\s*/)

function examEvent(exam: CalendarExam, viewerId: string, manager: boolean, person: string | null): MonthGridEvent {
  const [time, endTime] = splitSlot(exam.timeSlot)
  const subjectId = person ?? viewerId
  const supervisor = exam.supervisors.find((row) => row.assistantId === subjectId)
  const status: MonthGridEvent['status'] = supervisor
    ? supervisor.status
    : exam.declined?.some((row) => row.id === subjectId)
      ? 'rejected'
      : undefined
  return {
    id: exam.id,
    kind: 'exam',
    date: exam.date.slice(0, 10),
    time: time ?? exam.timeSlot,
    endTime,
    label: exam.courseCode,
    title: `${exam.courseCode} ${exam.courseName}`,
    place: exam.classroom ?? undefined,
    status,
    // How many supervisors are missing is a manager's fact (ADR-0002); an Ar.Gör's events never carry it.
    missing: manager ? Math.max(0, exam.requiredSupervisors - exam.supervisors.length) || undefined : undefined,
  }
}

// A task has a day and no time: an all-day event at the top of its day (spec 2026-12-03 §1). The cell has room for the
// task only; whose it is, a manager reads on the card (and in the person calendar).
function taskEvent(task: CalendarTask): MonthGridEvent {
  return {
    id: `task:${task.id}`,
    kind: 'task',
    allDay: true,
    date: task.date.slice(0, 10),
    time: '',
    label: task.description,
    title: task.description,
    status: taskCalendarStatus(task.status),
  }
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
export function CalendarMonth({ department, calendar, schedule, person, view, viewerId, manager, periodSlot, viewSlot, onReplace, onEmptySlotClick }: {
  department: string
  calendar: ExamCalendar
  schedule: WeeklyScheduleEntry[]
  // A manager's person calendar (or own Benim face): only this person's exams, tasks and lessons.
  person: string | null
  view: CalendarView
  viewerId: string
  manager: boolean
  periodSlot?: HTMLElement | null
  viewSlot?: HTMLElement | null
  onReplace: (changes: Record<string, string | null>) => void
  onEmptySlotClick?: (day: string, hour: number) => void
}) {
  const params = useSearchParams()
  const linkTo = useRecordLink()
  const [deletingLesson, setDeletingLesson] = useState<LessonDeleteTarget | null>(null)
  const { period: { month, monthDays, selectedDay, today }, exams, tasks, tasksError } = calendar
  const subjectId = person ?? viewerId
  const examEvents = exams.map((exam) => examEvent(exam, viewerId, manager, person))
  const visibleTasks = !manager ? tasks.filter((task) => task.assistant.id === viewerId) : tasks
  const lessons = lessonEvents(schedule.filter((entry) => entry.assistantId === subjectId), monthDays)
  const events = [...examEvents, ...visibleTasks.map(taskEvent), ...lessons]

  // A record opens in the Takvim (ADR-0029): beside the calendar on a desktop mouse, as the page under it elsewhere.
  // Coming back gives focus to the event it was opened from.
  const cardOf = (event: MonthGridEvent): MonthGridEventCard => {
    const action = (kind: 'exam' | 'task', id: string) => {
      const { href, onClick } = linkTo({ kind, id }, `event:${event.id}`)
      return { label: 'Aç', href, onClick }
    }
    if (event.kind === 'task') {
      const task = tasks.find((item) => `task:${item.id}` === event.id)
      return { body: task ? <TaskCardBody task={task} manager={manager} /> : null, action: task ? action('task', task.id) : undefined }
    }
    if (event.kind === 'lesson') {
      const entry = schedule.find((item) => event.id.startsWith(`lesson:${item.id}:`))
      const menu = manager && entry ? (
        <RecordMenu
          label="Ders işlemleri"
          items={[
            {
              label: 'Dersi sil',
              danger: true,
              onSelect: () => setDeletingLesson({
                id: entry.id,
                title: entry.description,
                detail: `${entry.assistant.name}, ${formatTimeSlot(entry.timeSlot)}: ${entry.description}`,
              }),
            },
          ]}
        />
      ) : undefined
      return { body: entry ? <LessonCardBody entry={entry} /> : null, menu }
    }
    const exam = exams.find((item) => item.id === event.id)
    return { body: exam ? <ExamCardBody exam={exam} viewerId={viewerId} manager={manager} /> : null, action: action('exam', event.id) }
  }

  // The record open in the Peek (the address carries it): its event is marked in the grid. A task's event id has a prefix.
  const peek = openRecordOf(params.toString())
  const openEventId = peek?.kind === 'exam' ? peek.id : peek?.kind === 'task' ? `task:${peek.id}` : undefined

  return (
    <>
      {tasksError && <p role="alert" className="mb-3 text-meta">Görevler alınamadı; takvimde yalnız sınavlar görünüyor.</p>}
      <MonthGrid
        month={month}
        events={events}
        selectedDay={selectedDay}
        today={today}
        view={toMonthGridView(view)}
        onSelectDay={(day) => onReplace({ date: day })}
        onMonthChange={(next) => {
          const prefix = `${next.year}-${String(next.month).padStart(2, '0')}-`
          const inMonth = examEvents.map((e) => e.date).filter((d) => d.startsWith(prefix))
          onReplace({ date: nearestEvent(inMonth, today)?.day ?? `${prefix}01` })
        }}
        onToday={() => onReplace({ date: today })}
        onViewChange={(next) => onReplace({ view: monthGridViewParam(next) })}
        eventCard={cardOf}
        openEventId={openEventId}
        periodSlot={periodSlot}
        viewSlot={viewSlot}
        onEmptySlotClick={onEmptySlotClick}
      />
      {manager && (
        <LessonDeleteDialog
          department={department}
          lesson={deletingLesson}
          onClose={() => setDeletingLesson(null)}
        />
      )}
    </>
  )
}
