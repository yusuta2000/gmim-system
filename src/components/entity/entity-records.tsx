'use client'

import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { ErrorBlock, PersonRecord, RecordMissing, RecordSkeleton } from '@/components/design-system'
import type { PersonTaskRow } from '@/components/design-system'
import { portalHref, useOptionalPortalContext } from '@/components/app-shell/portal-context'
import { parsePeek, peekHref, type Peek } from '@/components/entity/peek-address'
import { calendarKeys } from '@/features/calendar/queries/calendar-keys'
import { ExamRecordContent } from '@/features/calendar/components/exam-record'
import type { CalendarExam } from '@/features/calendar/types'
import { pointsKeys } from '@/features/points/queries/point-keys'
import type { PersonSummary } from '@/features/points/types'
import { taskKeys } from '@/features/tasks/queries/task-keys'
import { awaitsOwnAnswer, awaitsReview, fetchTaskRecord, TaskRecordBody, TaskReview, TaskTriage, type TaskRecordDto } from '@/features/tasks/components/task-record'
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

type PersonnelContext = { personId: string; backHref: string; onBack?: () => void }

// The record inside the Peek (panel or phone page): its title once it has arrived, what to draw, and the bar pinned
// under it (a task waiting for the reader's answer).
export function useEntityRecord(peek: Peek | null, personnel?: PersonnelContext): { title?: string; body: React.ReactNode; footer?: React.ReactNode } {
  const query = useRecord(peek)
  const { userId } = usePortal()
  if (!peek) return { body: null }
  if (query.isPending) return { body: <RecordSkeleton /> }
  if (query.isError) {
    const missing = query.error instanceof ApiError && (query.error.status === 404 || query.error.status === 403)
    return {
      body: missing
        ? <EntityMissing peek={peek} personnel={personnel} />
        : <ErrorBlock message="Kayıt alınamadı." onRetry={() => query.refetch()} />,
    }
  }
  const task = peek.kind === 'task' ? (query.data as TaskRecordDto) : null
  if (task && personnel && task.assistant.id !== personnel.personId) return { body: <EntityMissing peek={peek} personnel={personnel} /> }
  // The reader's own answer, or (D4) a manager's decision on a pending record. The API sends the approve consequence
  // only to managers, so awaitsReview never holds for an Ar.Gör.
  const footer = task && awaitsOwnAnswer(task, userId) ? <TaskTriage task={task} viewerId={userId!} /> : task && awaitsReview(task) ? <TaskReview task={task} /> : undefined
  return { title: recordTitle(peek, query.data), body: <RecordBody peek={peek} data={query.data} inPersonnel={!!personnel} />, footer }
}

const nouns = { person: 'Kişi', exam: 'Sınav', task: 'Görev' } as const

// Kart 5. In the Peek the way out closes it (the same page without ?peek=); on a person's own page it is the points table.
function EntityMissing({ peek, personnel }: { peek: Peek; personnel?: PersonnelContext }) {
  const portal = useOptionalPortalContext()
  const pathname = usePathname()
  const search = useSearchParams().toString()
  const inPeek = new URLSearchParams(search).has('peek')
  if (personnel) {
    return <RecordMissing noun={nouns[peek.kind]} backHref={personnel.backHref} backLabel={peek.kind === 'person' ? 'Personele dön' : 'Kaydı kapat'} headingLevel={peek.kind === 'person' ? 1 : 2} onBack={personnel.onBack} />
  }
  const back = inPeek || !portal
    ? { href: peekHref(pathname, search, null), label: 'Kaydı kapat' }
    : { href: portalHref('/points', portal.user, portal.department), label: 'Puan Tablosuna dön' }
  return <RecordMissing noun={nouns[peek.kind]} backHref={back.href} backLabel={back.label} />
}

function RecordBody({ peek, data, inPersonnel }: { peek: Peek; data: unknown; inPersonnel: boolean }) {
  if (peek.kind === 'person') return <PersonBody person={data as PersonSummary} inPersonnel={inPersonnel} />
  if (peek.kind === 'exam') return <ExamBody exam={data as CalendarExam} />
  return <TaskBody task={data as TaskRecordDto} />
}

function PersonBody({ person, inPersonnel }: { person: PersonSummary; inPersonnel: boolean }) {
  const { department, linkDepartment, manager, userId } = usePortal()
  const pathname = usePathname()
  const params = useSearchParams()
  const search = params.toString()
  const selected = inPersonnel ? parsePeek(params.get('peek')) : null
  const personnelLink = (peek: Peek): Pick<PersonTaskRow, 'href' | 'scroll' | 'replace' | 'current'> => ({
    href: peekHref(pathname, search, peek),
    scroll: false,
    replace: params.has('peek'),
    current: selected?.kind === peek.kind && selected.id === peek.id,
  })
  const recentTasks: PersonTaskRow[] | undefined = person.recentTasks?.map((task) => ({
    title: task.description,
    ...(inPersonnel ? personnelLink({ kind: 'task', id: task.id }) : { href: recordHref('task', task.id, linkDepartment) }),
    meta: formatDay(task.date, 'short'),
    value: formatPoints(task.points),
    status: task.status as Status,
    perspective: 'manager',
    origin: taskOrigin(task.source),
  }))
  const upcomingSupervisions: PersonTaskRow[] | undefined = person.upcomingSupervisions?.map((exam) => ({
    title: examTitle(exam),
    ...(inPersonnel ? personnelLink({ kind: 'exam', id: exam.id }) : { href: peekHref(pathname, search, { kind: 'exam', id: exam.id }) }),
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
      headingLevel={inPersonnel ? 1 : 2}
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
  const router = useRouter()
  const pathname = usePathname()
  const search = useSearchParams().toString()
  // The Peek draws the same record and manager tools as the exam's page; after a delete the Peek closes.
  return <ExamRecordContent id={exam.id} onDeleted={() => router.push(peekHref(pathname, search, null), { scroll: false })} />
}

function TaskBody({ task }: { task: TaskRecordDto }) {
  const { linkDepartment, userId } = usePortal()
  return (
    <div className="flex flex-col gap-6">
      <TaskRecordBody task={task} viewerId={userId ?? ''} />
      <Link href={recordHref('task', task.id, linkDepartment)} className="inline-flex min-h-11 items-center self-start text-body text-dept-ink underline-offset-3 hover:underline lg:not-any-pointer-coarse:min-h-0">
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
      <p className="text-list-title">{name}</p>
      {line && <p className="text-meta">{line}</p>}
    </>
  )
}
