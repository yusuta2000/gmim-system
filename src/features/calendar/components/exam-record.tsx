'use client'

import { Suspense } from 'react'
import { useRouter } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { ErrorBlock, RecordGrid, RecordMissing, RecordSkeleton, RosterGrid, Status } from '@/components/design-system'
import { CALENDAR_STATUS_LABEL } from '@/components/design-system/calendar-status'
import { usePortalContext } from '@/components/app-shell/portal-context'
import { ownScreenHref } from '@/components/entity/record-opening'
import { EntityLink } from '@/components/entity/entity-link'
import { RecordNavigation, useScreenOpening } from '@/components/entity/record-navigation'
import { useRecordNavigationSession, useRecordSourceLabel } from '@/components/entity/record-navigation-context'
import { calendarKeys } from '@/features/calendar/queries/calendar-keys'
import { useWeeklySchedule } from '@/features/calendar/queries/use-calendar'
import { CalendarScreen } from '@/features/calendar/components/calendar-screen'
import { SupervisorRowMenu } from '@/features/calendar/components/supervisor-actions'
import { SupervisorForm } from '@/features/calendar/components/supervisor-form'
import { DAY_NUMBERS, slotsOverlap } from '@/features/calendar/availability'
import { supervisorCount } from '@/features/calendar/supervisor-count'
import type { CalendarExam, WeeklyScheduleEntry } from '@/features/calendar/types'
import { ApiError, apiFetch } from '@/lib/api-client'
import { formatDay, formatMissing, formatTimeSlot } from '@/lib/format'
import { FRESH } from '@/lib/query-freshness'
import { linkDepartment } from '@/lib/record-links'

// A supervisor of the exam teaches at the same weekday and time (their weekly programme).
export function examConflict(exam: CalendarExam, schedules: WeeklyScheduleEntry[]) {
  const day = DAY_NUMBERS[exam.day]
  if (!day) return false
  const supervisorIds = new Set(exam.supervisors.map((item) => item.assistantId))
  return schedules.some((entry) => supervisorIds.has(entry.assistantId) && entry.dayOfWeek === day && slotsOverlap(exam.timeSlot, entry.timeSlot))
}

export const examTitle = (exam: Pick<CalendarExam, 'courseCode' | 'courseName'>) => `${exam.courseCode} ${exam.courseName}`

// One exam as a record (canvas M 06, T 09): the same grid in the Peek and on its own page. What it shows comes from
// GET /api/exams/[id], which already limits an Ar.Gör to their own supervision (ADR-0002); the manager rows are drawn
// only for a manager.
export function ExamRecordBody({ exam, viewerId, manager, schedules = [], headingLevel }: {
  exam: CalendarExam
  viewerId: string
  manager: boolean
  schedules?: WeeklyScheduleEntry[]
  headingLevel?: 1 | 2
}) {
  const own = exam.supervisors.find((row) => row.assistantId === viewerId)
  const gap = Math.max(0, exam.requiredSupervisors - exam.supervisors.length)
  const supervisors = exam.supervisors.map((row) => (
    // A row is never shorter than its "•••" (44 px with touch, 32 around a 28 px button with a mouse): hit areas never overlap.
    <span key={row.id} data-slot="supervisor-row" className="flex min-h-11 items-center justify-between gap-2 lg:not-any-pointer-coarse:min-h-8">
      {/* flex, not inline: a long name wraps inside its link, and the status follows with icon + word (ADR-0043 madde 4). */}
      <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
        <span className="min-w-0 text-list-title text-ink">
          <EntityLink kind="person" id={row.assistant.id}>{row.assistant.name}</EntityLink>
        </span>
        <span className="sr-only">, </span>
        <span className="inline-flex items-center gap-1 text-meta">
          <RosterGrid.StatusIcon status={row.status} />
          <span>{CALENDAR_STATUS_LABEL[row.status]}</span>
        </span>
      </span>
      <SupervisorRowMenu exam={exam} row={row} />
    </span>
  ))
  const declined = exam.declined.map((person) => (
    <span key={person.id} data-slot="declined-row" className="flex min-h-8 flex-wrap items-center gap-x-2 gap-y-0.5">
      <span className="min-w-0 text-list-title text-ink">
        <EntityLink kind="person" id={person.id}>{person.name}</EntityLink>
      </span>
      <span className="sr-only">, </span>
      <span className="inline-flex items-center gap-1 text-meta">
        <RosterGrid.StatusIcon status="rejected" />
        <span>reddetti</span>
      </span>
    </span>
  ))
  const managerRows = manager
    ? [
        { label: 'Gözetmen', value: supervisorCount(exam.supervisors.length, exam.requiredSupervisors) },
        ...(gap > 0 ? [{ label: 'Eksik', value: <Status status="pending" variant="text" label={formatMissing(gap)} /> }] : []),
        { label: 'Gözetmenler', value: supervisors.length ? supervisors : 'Henüz atanmadı' },
        ...(declined.length ? [{ label: 'Reddedenler', value: declined }] : []),
      ]
    : [
        // ADR-0002 madde 1a: on their own exam an Ar.Gör sees the count and the other supervisors' names, no status.
        { label: 'Gözetmen', value: supervisorCount((own ? 1 : 0) + (exam.coSupervisors?.length ?? 0), exam.requiredSupervisors) },
        {
          label: 'Diğer gözetmenler',
          value: exam.coSupervisors?.length
            ? exam.coSupervisors.map((person) => <span key={person.id} className="flex text-list-title text-ink"><EntityLink kind="person" id={person.id}>{person.name}</EntityLink></span>)
            : 'Henüz yok',
        },
      ]
  return (
    <RecordGrid
      title={examTitle(exam)}
      fullTitle
      headingLevel={headingLevel}
      kind="Sınav"
      status={!manager && own ? (own.status === 'pending' ? 'assigned' : 'approved') : undefined}
      origin="assignment"
      keyRows={[
        // "10 Aralık Perşembe, 18:00–20:00" on one line (ADR-0017 3-B): with a time the year is left out.
        { label: 'Ne zaman', value: formatDay(exam.date, 'weekday'), detail: formatTimeSlot(exam.timeSlot) },
        ...(exam.classroom ? [{ label: 'Nerede', value: exam.classroom }] : []),
      ]}
      rows={[
        ...(exam.instructor ? [{ label: 'Hoca', value: exam.instructor }] : []),
        ...managerRows,
        ...(examConflict(exam, schedules) ? [{ label: 'Uyarı', value: 'Program çakışması var' }] : []),
      ]}
      description={exam.notes ?? undefined}
    />
  )
}

export function useExam(id: string) {
  const { department } = usePortalContext()
  return useQuery({ queryKey: calendarKeys.exam(department, id), queryFn: () => apiFetch<CalendarExam>(`/api/exams/${encodeURIComponent(id)}`), staleTime: FRESH.short })
}

// The record's body with its manager tools, or the not-found and error lines. Shared by the Peek and the page.
export function ExamRecordContent({ id, headingLevel, onDeleted }: { id: string; headingLevel?: 1 | 2; onDeleted: () => void }) {
  const { user, department } = usePortalContext()
  const calendarHref = ownScreenHref('exam', user.role, linkDepartment(user, department))
  const exam = useExam(id)
  const schedule = useWeeklySchedule(department)
  const manager = user.role !== 'user'
  const Heading = headingLevel === 1 ? 'h1' : 'h2'
  if (exam.isPending) return <RecordSkeleton />
  if (exam.isError) {
    const missing = exam.error instanceof ApiError && (exam.error.status === 404 || exam.error.status === 403)
    if (missing) return <RecordMissing noun="Sınav" backHref={calendarHref} backLabel="Takvime dön" headingLevel={headingLevel} />
    return (
      <div className="flex flex-col gap-2">
        <Heading className="text-focus-title">Sınav alınamadı</Heading>
        <ErrorBlock message="Bağlantınızı kontrol edip yeniden deneyin." onRetry={() => exam.refetch()} />
      </div>
    )
  }
  return (
    <div className="flex flex-col gap-8">
      <ExamRecordBody exam={exam.data} viewerId={user.id} manager={manager} schedules={schedule.data ?? []} headingLevel={headingLevel} />
      {manager && <SupervisorForm exam={exam.data} onDeleted={onDeleted} />}
    </div>
  )
}

// The exam's own address (spec D5b). Desktop mouse: the calendar with the record in the panel beside it. Phone and
// tablet: the record is the whole page, back to the calendar.
export function ExamRecordPage({ id }: { id: string }) {
  const { user, department } = usePortalContext()
  const router = useRouter()
  const navigation = useRecordNavigationSession()
  const opening = useScreenOpening()
  const exam = useExam(id)
  const listHref = ownScreenHref('exam', user.role, linkDepartment(user, department))
  // A deleted exam goes back to where it was opened from, the calendar otherwise (ADR-0029 madde 4, E3.5 G31).
  const afterDelete = navigation ? () => navigation.close(listHref) : () => router.push(listHref, { scroll: false })
  // A supervisor opened from here offers the way back by the exam's name (ADR-0028).
  useRecordSourceLabel(exam.data ? examTitle(exam.data) : undefined)
  return (
    <RecordNavigation
      list={<Suspense><CalendarScreen /></Suspense>}
      backHref={listHref}
      backLabel="Takvim"
      title={exam.data ? examTitle(exam.data) : undefined}
      recordKey={`${id}:${exam.data ? 'ready' : 'loading'}`}
      opening={opening}
    >
      {(headingLevel) => <ExamRecordContent id={id} headingLevel={headingLevel} onDeleted={afterDelete} />}
    </RecordNavigation>
  )
}
