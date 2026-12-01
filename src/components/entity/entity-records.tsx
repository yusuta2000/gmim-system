'use client'

import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import { usePathname, useSearchParams } from 'next/navigation'
import { ErrorBlock, PersonRecord, RecordGrid, RecordSkeleton } from '@/components/design-system'
import type { PersonTaskRow } from '@/components/design-system'
import { useOptionalPortalContext } from '@/components/app-shell/portal-context'
import { EntityLink } from '@/components/entity/entity-link'
import { peekHref, type Peek } from '@/components/entity/peek-address'
import { calendarKeys } from '@/features/calendar/queries/calendar-keys'
import type { CalendarExam } from '@/features/calendar/types'
import { pointsKeys } from '@/features/points/queries/point-keys'
import type { PersonSummary } from '@/features/points/types'
import { taskKeys } from '@/features/tasks/queries/task-keys'
import { fetchTaskRecord, type TaskRecordDto } from '@/features/tasks/components/task-record'
import { ApiError, apiFetch } from '@/lib/api-client'
import { formatDay, formatPoints, roleLabel, taskOrigin, type Status } from '@/lib/format'
import { FRESH } from '@/lib/query-freshness'
import { recordHref } from '@/lib/record-links'

// What the Peek and the preview card draw for each kind. Each record asks its own read endpoint, which decides what
// this reader may see (ADR-0002); a section the answer lacks is not drawn.
type Department = 'GMIM' | 'DUIM'

function usePortal() {
  const portal = useOptionalPortalContext()
  const department: Department = portal?.department ?? 'GMIM'
  // Links inside a record keep the Dekan's department (spec invariant 2).
  const linkDepartment = portal?.user.role === 'dekan' ? department : undefined
  return { department, linkDepartment, manager: !!portal && portal.user.role !== 'user', userId: portal?.user.id }
}

// `null` (no record open) keeps all three idle; hooks run in the same order either way.
function useRecord(open: Peek | null) {
  const { department } = usePortal()
  const peek = open ?? { kind: null, id: '' }
  const id = encodeURIComponent(peek.id)
  // One query per kind keeps each kind's own key (and its invalidation rows); the other two stay idle.
  const person = useQuery({
    queryKey: pointsKeys.person(department, peek.id),
    queryFn: () => apiFetch<PersonSummary>(`/api/people/${id}/summary`),
    staleTime: FRESH.short,
    enabled: peek.kind === 'person',
  })
  const exam = useQuery({
    queryKey: calendarKeys.exam(department, peek.id),
    queryFn: () => apiFetch<CalendarExam>(`/api/exams/${id}`),
    staleTime: FRESH.short,
    enabled: peek.kind === 'exam',
  })
  const task = useQuery({ queryKey: taskKeys.record(peek.id), queryFn: () => fetchTaskRecord(peek.id), staleTime: FRESH.short, enabled: peek.kind === 'task' })
  return peek.kind === 'person' ? person : peek.kind === 'exam' ? exam : task
}

// The record's title for the panel's landmark name ("Kayıt: <title>"), once it has arrived.
function recordTitle(peek: Peek, data: unknown): string | undefined {
  if (!data) return undefined
  if (peek.kind === 'person') return (data as PersonSummary).name
  if (peek.kind === 'exam') return examTitle(data as CalendarExam)
  return (data as TaskRecordDto).description
}

const examTitle = (exam: Pick<CalendarExam, 'courseCode' | 'courseName'>) => `${exam.courseCode} ${exam.courseName}`

// The record inside the Peek (panel or phone page): its title once it has arrived, and what to draw.
export function useEntityRecord(peek: Peek | null): { title?: string; body: React.ReactNode } {
  const query = useRecord(peek)
  if (!peek) return { body: null }
  if (query.isPending) return { body: <RecordSkeleton /> }
  if (query.isError) {
    const missing = query.error instanceof ApiError && (query.error.status === 404 || query.error.status === 403)
    return {
      body: missing
        ? <p className="text-body text-ink-muted">Bu kayıt bulunamadı ya da görme yetkiniz yok.</p>
        : <ErrorBlock message="Kayıt yüklenemedi." onRetry={() => query.refetch()} />,
    }
  }
  return { title: recordTitle(peek, query.data), body: <RecordBody peek={peek} data={query.data} /> }
}

function RecordBody({ peek, data }: { peek: Peek; data: unknown }) {
  if (peek.kind === 'person') return <PersonBody person={data as PersonSummary} />
  if (peek.kind === 'exam') return <ExamBody exam={data as CalendarExam} />
  return <TaskBody task={data as TaskRecordDto} />
}

function PersonBody({ person }: { person: PersonSummary }) {
  const { department, linkDepartment, manager, userId } = usePortal()
  const pathname = usePathname()
  const search = useSearchParams().toString()
  const recentTasks: PersonTaskRow[] | undefined = person.recentTasks?.map((task) => ({
    title: task.description,
    href: recordHref('task', task.id, linkDepartment),
    meta: formatDay(task.date, 'short'),
    value: formatPoints(task.points),
    status: task.status as Status,
    perspective: 'manager',
    origin: taskOrigin(task.source),
  }))
  const upcomingSupervisions: PersonTaskRow[] | undefined = person.upcomingSupervisions?.map((exam) => ({
    title: examTitle(exam),
    href: peekHref(pathname, search, { kind: 'exam', id: exam.id }),
    meta: `${formatDay(exam.date, 'short')}, ${exam.timeSlot}`,
    status: exam.status === 'pending' ? 'assigned' : 'approved',
    perspective: 'manager',
    origin: 'assignment',
  }))
  const contact = person.contact && [
    { label: 'E-posta', value: person.contact.email },
    { label: 'Telefon', value: person.contact.phone },
  ].filter((row): row is { label: string; value: string } => !!row.value)
  const record = (
    <PersonRecord
      name={person.name}
      role={person.role && roleLabel(person.role, department)}
      points={person.totalPoints}
      rank={person.rank}
      total={person.total}
      breakdown={person.breakdown?.map((row) => ({ label: row.name, count: row.count, points: row.points }))}
      recentTasks={recentTasks}
      upcomingSupervisions={upcomingSupervisions}
      contact={contact}
    />
  )
  if (manager || person.id === userId || person.totalPoints === undefined) return record
  // Canvas T 11: an Ar.Gör is told why a colleague's record stops at the rank (ADR-0002).
  return (
    <div className="flex flex-col gap-8">
      {record}
      <p className="text-body text-ink-muted">Başka bir kişinin yalnız puanını ve sırasını görürsünüz.</p>
    </div>
  )
}

function ExamBody({ exam }: { exam: CalendarExam }) {
  const { manager, userId } = usePortal()
  const own = exam.supervisors.find((row) => row.assistantId === userId)
  const supervisors = exam.supervisors.map((row) => (
    <span key={row.id} className="block">
      <EntityLink kind="person" id={row.assistant.id}>{row.assistant.name}</EntityLink>
      {row.status === 'pending' ? <span className="text-ink-muted">, yanıt bekliyor</span> : null}
    </span>
  ))
  return (
    <RecordGrid
      title={examTitle(exam)}
      fullTitle
      kind="Sınav"
      status={!manager && own ? (own.status === 'pending' ? 'assigned' : 'approved') : undefined}
      origin="assignment"
      keyRows={[
        { label: 'Ne zaman', value: formatDay(exam.date, 'long'), detail: exam.timeSlot },
        ...(exam.classroom ? [{ label: 'Nerede', value: exam.classroom }] : []),
      ]}
      rows={[
        { label: 'Hoca', value: exam.instructor },
        ...(manager ? [{ label: 'Gözetmenler', value: supervisors.length ? supervisors : `Henüz yok, ${exam.requiredSupervisors} gerekli` }] : []),
      ]}
      description={exam.notes ?? undefined}
    />
  )
}

function TaskBody({ task }: { task: TaskRecordDto }) {
  const { linkDepartment, userId } = usePortal()
  const own = task.assistant.id === userId
  return (
    <div className="flex flex-col gap-6">
      <RecordGrid
        title={task.description}
        fullTitle
        status={task.status}
        perspective={own ? 'self' : 'manager'}
        kind={task.category?.name}
        keyRows={[
          { label: 'Ne zaman', value: formatDay(task.exam?.date ?? task.date, 'long'), detail: task.exam?.timeSlot },
          ...(task.exam?.classroom ? [{ label: 'Nerede', value: task.exam.classroom }] : []),
        ]}
        rows={[
          ...(own ? [] : [{ label: 'Kişi', value: <EntityLink kind="person" id={task.assistant.id}>{task.assistant.name}</EntityLink> }]),
          ...(task.assignedBy ? [{ label: 'Atayan', value: <EntityLink kind="person" id={task.assignedBy.id}>{task.assignedBy.name}</EntityLink> }] : []),
          { label: 'Puan', value: formatPoints(task.points) },
          ...(task.rejectionReason ? [{ label: 'Ret sebebi', value: task.rejectionReason }] : []),
        ]}
        description={task.notes ?? undefined}
      />
      <Link href={recordHref('task', task.id, linkDepartment)} className="self-start text-body text-dept-ink underline-offset-3 hover:underline">
        Görev sayfasını açın
      </Link>
    </div>
  )
}

// The preview card over a linked name: the few facts the record leads with. Supplemental only (everything is also on
// the record), so a failed or slow load just shows the name.
export function EntityPreview({ peek, name }: { peek: Peek; name: React.ReactNode }) {
  const query = useRecord(peek)
  const { department } = usePortal()
  let line: string | null = null
  if (query.data && peek.kind === 'person') {
    const person = query.data as PersonSummary
    const role = person.role && person.role !== 'user' ? roleLabel(person.role, department) : null
    const points = person.totalPoints === undefined ? null : person.rank ? `${formatPoints(person.totalPoints)}, sıra ${person.rank} / ${person.total}` : formatPoints(person.totalPoints)
    line = [role, points].filter(Boolean).join(', ') || null
  } else if (query.data && peek.kind === 'exam') {
    const exam = query.data as CalendarExam
    line = `${formatDay(exam.date, 'short')}, ${exam.timeSlot}`
  } else if (query.data) {
    const task = query.data as TaskRecordDto
    line = `${formatDay(task.date, 'short')}, ${formatPoints(task.points)}`
  }
  return (
    <>
      <p className="font-semibold">{name}</p>
      {line && <p className="text-meta text-ink-muted">{line}</p>}
    </>
  )
}
