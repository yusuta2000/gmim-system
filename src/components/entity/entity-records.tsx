'use client'

import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { ErrorBlock, PersonRecord, RecordMissing, RecordSkeleton } from '@/components/design-system'
import { PersonRecordMenu } from '@/features/people/components/person-actions'
import type { PersonTaskRow } from '@/components/design-system'
import { useOptionalPortalContext } from '@/components/app-shell/portal-context'
import { openRecordOf, peekHref, type Peek } from '@/components/entity/peek-address'
import { useRecordLink, useRecordLinkTo } from '@/components/entity/record-navigation-context'
import { ownScreenHref } from '@/components/entity/record-opening'
import { calendarKeys } from '@/features/calendar/queries/calendar-keys'
import { ExamRecordContent } from '@/features/calendar/components/exam-record'
import { PeriodTasks } from '@/features/tasks/components/period-tasks'
import type { CalendarExam } from '@/features/calendar/types'
import { pointsKeys } from '@/features/points/queries/point-keys'
import type { PersonSummary } from '@/features/points/types'
import { taskKeys } from '@/features/tasks/queries/task-keys'
import { awaitsOwnAnswer, awaitsReview, fetchTaskRecord, TaskRecordBody, TaskReview, TaskTriage, type TaskRecordDto } from '@/features/tasks/components/task-record'
import { ApiError, apiFetch } from '@/lib/api-client'
import { formatDay, formatPoints, roleLabel } from '@/lib/format'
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

type PersonnelContext = { personId: string; backHref: string; backLabel?: string; onBack?: () => void; headingLevel?: 1 | 2 }
// `chained`: a step of a record chain (record-chain-step.tsx), which offers "Kendi ekranında aç" itself.
type PeekReturn = { href: string; onClose: () => void; chained?: boolean }

// The record inside the Peek (panel or phone page): its title once it has arrived, what to draw, and the bar pinned
// under it (a task waiting for the reader's answer).
export function useEntityRecord(peek: Peek | null, personnel?: PersonnelContext, close?: PeekReturn): { title?: string; body: React.ReactNode; footer?: React.ReactNode } {
  const query = useRecord(peek)
  const { userId } = usePortal()
  if (!peek) return { body: null }
  if (query.isPending) return { body: <RecordSkeleton /> }
  if (query.isError) {
    const missing = query.error instanceof ApiError && (query.error.status === 404 || query.error.status === 403)
    return {
      body: missing
        ? <EntityMissing peek={peek} personnel={personnel} close={close} />
        : <ErrorBlock message="Kayıt alınamadı." onRetry={() => query.refetch()} />,
    }
  }
  const task = peek.kind === 'task' ? (query.data as TaskRecordDto) : null
  if (task && personnel && task.assistant.id !== personnel.personId) return { body: <EntityMissing peek={peek} personnel={personnel} /> }
  // The reader's own answer, or (D4) a manager's decision on a pending record. The API sends the approve consequence
  // only to managers, so awaitsReview never holds for an Ar.Gör.
  const footer = task && awaitsOwnAnswer(task, userId) ? <TaskTriage task={task} viewerId={userId!} /> : task && awaitsReview(task) ? <TaskReview task={task} /> : undefined
  return { title: recordTitle(peek, query.data), body: <RecordBody peek={peek} data={query.data} headingLevel={personnel ? personnel.headingLevel ?? 1 : 2} close={close} />, footer }
}

const nouns = { person: 'Kişi', exam: 'Sınav', task: 'Görev' } as const

// Kart 5. In the Peek the way out closes it (the same page without ?acik=); on a person's own page it is the points table.
function EntityMissing({ peek, personnel, close }: { peek: Peek; personnel?: PersonnelContext; close?: PeekReturn }) {
  const portal = useOptionalPortalContext()
  const pathname = usePathname()
  const search = useSearchParams().toString()
  const inPeek = !!openRecordOf(search)
  if (personnel) {
    return <RecordMissing noun={nouns[peek.kind]} backHref={personnel.backHref} backLabel={peek.kind === 'person' ? personnel.backLabel ?? 'Personele dön' : 'Kaydı kapat'} headingLevel={peek.kind === 'person' ? personnel.headingLevel ?? 1 : 2} onBack={personnel.onBack} />
  }
  // In a container the way out closes it (the same screen without `acik`); a person's record page of its own goes back to
  // the person's own screen (ADR-0029 madde 4).
  const own = inPeek || !portal || peek.kind !== 'person' ? undefined : ownScreenHref('person', portal.user.role, portal.user.role === 'dekan' ? portal.department : undefined)
  const closed = peekHref(pathname, search, null)
  const label = !own ? 'Kaydı kapat' : portal?.user.role === 'user' ? 'Görevlendirme sırasına dön' : 'Personele dön'
  return <RecordMissing noun={nouns[peek.kind]} backHref={close?.href ?? own ?? closed} backLabel={label} onBack={close?.onClose} />
}

function RecordBody({ peek, data, headingLevel, close }: { peek: Peek; data: unknown; headingLevel: 1 | 2; close?: PeekReturn }) {
  if (peek.kind === 'person') return <PersonBody person={data as PersonSummary} headingLevel={headingLevel} />
  if (peek.kind === 'exam') return <ExamBody exam={data as CalendarExam} close={close} />
  return <TaskBody task={data as TaskRecordDto} chained={!!close?.chained} />
}

// The one person record (ADR-0028), the same wherever it is opened. What the summary endpoint returned for this reader is
// all it draws (ADR-0002, ADR-0023). This period's tasks are for a manager and for the person themselves, when the person
// is in the order (Ar.Gör, Temsilci); a task or an exam row is a step to that record, whose way back names this person.
function PersonBody({ person, headingLevel }: { person: PersonSummary; headingLevel: 1 | 2 }) {
  const { department, manager, userId } = usePortal()
  const recordLink = useRecordLinkTo()
  const taskDepartment = person.department ?? department
  const ranked = person.role ? person.role === 'user' || person.role === 'admin' : person.totalPoints !== undefined
  const showTasks = ranked && (manager || person.id === userId)
  const upcomingSupervisions: PersonTaskRow[] | undefined = person.upcomingSupervisions?.map((exam) => {
    const { href, ...linkProps } = recordLink({ kind: 'exam', id: exam.id }, `person-exam:${exam.id}`)
    return {
      title: examTitle(exam),
      href,
      linkProps,
      meta: `${formatDay(exam.date, 'short')}, ${exam.timeSlot}`,
      status: exam.status === 'pending' ? 'assigned' : 'approved',
      perspective: 'manager',
      origin: 'assignment',
    }
  })
  // A manager's actions on an Ar.Gör or a Temsilci, the same as the Personel row's menu (E3 bilet 07).
  const manageable = manager && ranked && person.role !== undefined && person.isActive !== undefined
  const contact = person.contact && [
    { label: 'E-posta', value: person.contact.email },
    { label: 'Telefon', value: person.contact.phone },
  ].filter((row): row is { label: string; value: string } => !!row.value)
  const record = (
    <PersonRecord
      name={person.name}
      headingLevel={headingLevel}
      role={person.role && roleLabel(person.role, department)}
      points={person.totalPoints}
      rank={person.rank}
      total={person.total}
      deviation={person.deviation}
      periodTaskCount={person.periodTaskCount}
      lastTaskDate={person.lastTaskDate}
      breakdown={person.breakdown?.map((row) => ({ label: row.name, count: row.count, points: row.points }))}
      tasks={showTasks ? (
        <PeriodTasks subject={{ kind: 'person', person }} department={taskDepartment} level={headingLevel === 1 ? 2 : 3} />
      ) : undefined}
      upcomingSupervisions={upcomingSupervisions}
      permanentDuties={person.permanentDuties}
      contact={contact}
      actions={manageable ? (
        <PersonRecordMenu person={{ id: person.id, name: person.name, role: person.role!, isActive: person.isActive!, permanentDuties: person.permanentDuties }} department={taskDepartment as Department} />
      ) : undefined}
    />
  )
  if (manager || person.id === userId || person.totalPoints === undefined) return record
  // An Ar.Gör is told what a colleague's record holds and what it leaves out (ADR-0002, ADR-0023).
  return (
    <div className="flex flex-col gap-8">
      {record}
      <p className="text-body text-ink-muted">Başka bir kişinin puanını, sırasını ve eşit paya göre durumunu görürsünüz. Görevleri, barem dökümü ve iletişim bilgisi yalnız yöneticilere görünür.</p>
    </div>
  )
}

// "Görev sayfasını açın" is a step in history (G24): going back gives the container back with the task in it.
function TaskBody({ task, chained }: { task: TaskRecordDto; chained: boolean }) {
  const { linkDepartment, userId } = usePortal()
  const link = useRecordLink(recordHref('task', task.id, linkDepartment), `task-page:${task.id}`)
  if (chained) return <TaskRecordBody task={task} viewerId={userId ?? ''} />
  return (
    <div className="flex flex-col gap-6">
      <TaskRecordBody task={task} viewerId={userId ?? ''} />
      <Link {...link} className="inline-flex min-h-11 items-center self-start text-body text-dept-ink underline-offset-3 hover:underline lg:not-any-pointer-coarse:min-h-0">
        Görev sayfasını açın
      </Link>
    </div>
  )
}

function ExamBody({ exam, close }: { exam: CalendarExam; close?: PeekReturn }) {
  const router = useRouter()
  const pathname = usePathname()
  const search = useSearchParams().toString()
  return <ExamRecordContent id={exam.id} onDeleted={close?.onClose ?? (() => router.replace(peekHref(pathname, search, null), { scroll: false }))} />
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
