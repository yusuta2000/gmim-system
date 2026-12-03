'use client'

import { Suspense } from 'react'
import { useRouter } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { ErrorBlock, RecordContainer, RecordGrid, RecordSkeleton, useDesktopPointer } from '@/components/design-system'
import { portalHref, usePortalContext } from '@/components/app-shell/portal-context'
import { EntityLink } from '@/components/entity/entity-link'
import { calendarKeys } from '@/features/calendar/queries/calendar-keys'
import { useWeeklySchedule } from '@/features/calendar/queries/use-calendar'
import { CalendarScreen } from '@/features/calendar/components/calendar-screen'
import { SupervisorRowMenu } from '@/features/calendar/components/supervisor-actions'
import { SupervisorForm } from '@/features/calendar/components/supervisor-form'
import type { CalendarExam, WeeklyScheduleEntry } from '@/features/calendar/types'
import { ApiError, apiFetch } from '@/lib/api-client'
import { formatDay, formatTimeSlot } from '@/lib/format'
import { FRESH } from '@/lib/query-freshness'

const DAY_NUMBERS: Record<string, number> = { Pazartesi: 1, Salı: 2, Çarşamba: 3, Perşembe: 4, Cuma: 5, Cumartesi: 6, Pazar: 7 }

function parseSlot(value: string): [number, number] | null {
  const match = value.match(/(\d{1,2}):(\d{2})\s*[-–]\s*(\d{1,2}):(\d{2})/)
  if (!match) return null
  return [Number(match[1]) * 60 + Number(match[2]), Number(match[3]) * 60 + Number(match[4])]
}

function overlaps(first: string, second: string) {
  const a = parseSlot(first)
  const b = parseSlot(second)
  return Boolean(a && b && a[0] < b[1] && a[1] > b[0])
}

// A supervisor of the exam teaches at the same weekday and time (their weekly programme).
export function examConflict(exam: CalendarExam, schedules: WeeklyScheduleEntry[]) {
  const day = DAY_NUMBERS[exam.day]
  if (!day) return false
  const supervisorIds = new Set(exam.supervisors.map((item) => item.assistantId))
  return schedules.some((entry) => supervisorIds.has(entry.assistantId) && entry.dayOfWeek === day && overlaps(exam.timeSlot, entry.timeSlot))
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
    <span key={row.id} className="flex items-center justify-between gap-2">
      {/* flex, not inline: a long name wraps inside its link, and the status follows. On the phone the link pulls 12 px
          up and down to reach 44 px (EntityLink); the top padding gives that back and the bottom pull is dropped, so a wrapped name never overlaps its status or the next row. */}
      <span className="flex min-w-0 flex-wrap items-baseline max-lg:pt-3 max-lg:[&>a]:mb-0">
        <EntityLink kind="person" id={row.assistant.id}>{row.assistant.name}</EntityLink>
        <span className="text-ink-muted">{row.status === 'pending' ? ', yanıt bekliyor' : ', kabul etti'}</span>
      </span>
      <SupervisorRowMenu exam={exam} row={row} />
    </span>
  ))
  const managerRows = manager
    ? [
        { label: 'Gözetmen sayısı', value: `${exam.supervisors.length} / ${exam.requiredSupervisors}` },
        ...(gap > 0 ? [{ label: 'Eksik', value: <span className="font-medium text-status-pending-ink">{gap} gözetmen eksik</span> }] : []),
        { label: 'Gözetmenler', value: supervisors.length ? supervisors : 'Henüz atanmadı' },
        ...(exam.declined.length ? [{ label: 'Reddedenler', value: exam.declined.map((person) => person.name).join(', ') }] : []),
      ]
    : [
        // ADR-0002 madde 1a: on their own exam an Ar.Gör sees the count and the other supervisors' names, no status.
        { label: 'Gözetmen sayısı', value: `${(own ? 1 : 0) + (exam.coSupervisors?.length ?? 0)} / ${exam.requiredSupervisors}` },
        {
          label: 'Diğer gözetmenler',
          value: exam.coSupervisors?.length
            ? exam.coSupervisors.map((person) => <span key={person.id} className="flex"><EntityLink kind="person" id={person.id}>{person.name}</EntityLink></span>)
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
        { label: 'Ne zaman', value: formatDay(exam.date, 'long'), detail: formatTimeSlot(exam.timeSlot) },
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
  const exam = useExam(id)
  const schedule = useWeeklySchedule(department)
  const manager = user.role !== 'user'
  const Heading = headingLevel === 1 ? 'h1' : 'h2'
  if (exam.isPending) return <RecordSkeleton />
  if (exam.isError) {
    const missing = exam.error instanceof ApiError && (exam.error.status === 404 || exam.error.status === 403)
    return (
      <div className="flex flex-col gap-2">
        <Heading className="text-focus-title text-ink">{missing ? 'Sınav bulunamadı' : 'Sınav yüklenemedi'}</Heading>
        {missing
          ? <p className="text-body text-ink-muted">Bu sınav silinmiş ya da görme yetkiniz yok.</p>
          : <ErrorBlock message="Bağlantınızı kontrol edip yeniden deneyin." onRetry={() => exam.refetch()} />}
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
  const desktop = useDesktopPointer()
  const exam = useExam(id)
  const listHref = portalHref('/calendar', user, department)
  const back = () => router.push(listHref, { scroll: false })
  if (desktop === null) return <div data-part="record-placeholder" aria-busy="true" className="min-h-[50dvh]" />
  if (desktop) {
    return (
      <>
        <Suspense><CalendarScreen /></Suspense>
        <RecordContainer mode="panel" title={exam.data ? examTitle(exam.data) : undefined} recordKey={`${id}:${exam.data ? 'ready' : 'loading'}`} onClose={back}>
          <ExamRecordContent id={id} headingLevel={2} onDeleted={back} />
        </RecordContainer>
      </>
    )
  }
  return (
    <RecordContainer mode="page" backHref={listHref} backLabel="Takvim">
      <ExamRecordContent id={id} headingLevel={1} onDeleted={back} />
    </RecordContainer>
  )
}
