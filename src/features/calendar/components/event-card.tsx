'use client'

import type { ReactNode } from 'react'
import { StatusText } from '@/components/design-system'
import { EntityLink } from '@/components/entity/entity-link'
import type { CalendarExam, CalendarTask, WeeklyScheduleEntry } from '@/features/calendar/types'
import { formatDay, formatTimeSlot, statusLabel } from '@/lib/format'

// What the calendar's event card says about an exam, a task or a lesson (spec 2026-12-03 §2). Plain lines, no boxes
// (DESIGN.md): when and where first, then the people. What each reader may see is already decided by the API
// (ADR-0002); a manager's card names everyone with their answer, an Ar.Gör's only names the others (madde 1a).

function Line({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[88px_minmax(0,1fr)] gap-x-3 text-body">
      <dt className="text-meta text-ink-muted">{label}</dt>
      <dd className="min-w-0 [overflow-wrap:anywhere]">{children}</dd>
    </div>
  )
}

const WEEKDAYS = ['', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar']

export function ExamCardBody({ exam, viewerId, manager }: { exam: CalendarExam; viewerId: string; manager: boolean }) {
  const own = exam.supervisors.find((row) => row.assistantId === viewerId)
  const count = manager ? exam.supervisors.length : (own ? 1 : 0) + (exam.coSupervisors?.length ?? 0)
  const gap = Math.max(0, exam.requiredSupervisors - exam.supervisors.length)
  return (
    <dl className="flex flex-col gap-2">
      <Line label="Ne zaman">{formatDay(exam.date, 'weekday')}, {formatTimeSlot(exam.timeSlot)}</Line>
      {exam.classroom && <Line label="Nerede">{exam.classroom}</Line>}
      {exam.instructor && <Line label="Hoca">{exam.instructor}</Line>}
      {!manager && own && <Line label="Siz"><StatusText status={own.status === 'pending' ? 'assigned' : 'approved'} perspective="self" origin="assignment" /></Line>}
      <Line label="Gözetmenler">
        <span>{count} / {exam.requiredSupervisors}</span>
        {manager && gap > 0 && <span className="font-medium text-status-pending-ink">, {gap} eksik</span>}
      </Line>
      {manager
        ? exam.supervisors.length > 0 && (
            <ul className="ml-[100px] flex flex-col gap-1 text-body">
              {exam.supervisors.map((row) => (
                <li key={row.id} className="min-w-0">
                  <EntityLink kind="person" id={row.assistant.id}>{row.assistant.name}</EntityLink>
                  <span className="text-ink-muted">{row.status === 'pending' ? ', yanıt bekliyor' : ', kabul etti'}</span>
                </li>
              ))}
            </ul>
          )
        : !!exam.coSupervisors?.length && (
            <ul className="ml-[100px] flex flex-col gap-1 text-body">
              {exam.coSupervisors.map((person) => <li key={person.id}><EntityLink kind="person" id={person.id}>{person.name}</EntityLink></li>)}
            </ul>
          )}
    </dl>
  )
}

export function TaskCardBody({ task, manager }: { task: CalendarTask; manager: boolean }) {
  const origin = task.source === 'external' ? 'report' : 'assignment'
  return (
    <dl className="flex flex-col gap-2">
      <Line label="Gün">{formatDay(task.date, 'weekday')}</Line>
      {manager && <Line label="Kişi"><EntityLink kind="person" id={task.assistant.id}>{task.assistant.name}</EntityLink></Line>}
      <Line label="Durum"><span className="font-medium">{statusLabel(task.status, manager ? 'manager' : 'self', origin)}</span></Line>
      <Line label="Puan">{task.points}{task.category ? `, ${task.category.name}` : ''}</Line>
    </dl>
  )
}

export function LessonCardBody({ entry }: { entry: WeeklyScheduleEntry }) {
  return (
    <dl className="flex flex-col gap-2">
      <Line label="Ne zaman">Her {WEEKDAYS[entry.dayOfWeek]}, {formatTimeSlot(entry.timeSlot)}</Line>
      <Line label="Kişi"><EntityLink kind="person" id={entry.assistant.id}>{entry.assistant.name}</EntityLink></Line>
      <Line label="Kaynak">Haftalık program</Line>
    </dl>
  )
}
