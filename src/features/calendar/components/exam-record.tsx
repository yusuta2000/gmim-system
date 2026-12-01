'use client'

import { Suspense, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { LoaderCircle } from 'lucide-react'
import { toast } from 'sonner'
import { ErrorBlock, RecordContainer, RecordGrid, RecordSkeleton, useDesktopPointer } from '@/components/design-system'
import { portalHref, usePortalContext } from '@/components/app-shell/portal-context'
import { EntityLink } from '@/components/entity/entity-link'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { categoryKeys } from '@/features/management/categories/category-keys'
import { peopleKeys } from '@/features/people/queries/people-keys'
import { examBaremOptions, type BaremCategory } from '@/features/calendar/barem'
import { calendarKeys } from '@/features/calendar/queries/calendar-keys'
import { useWeeklySchedule } from '@/features/calendar/queries/use-calendar'
import { CalendarScreen } from '@/features/calendar/components/calendar-screen'
import type { CalendarExam, WeeklyScheduleEntry } from '@/features/calendar/types'
import { ApiError, apiFetch } from '@/lib/api-client'
import { formatDay, formatTimeSlot } from '@/lib/format'
import { invalidateFor } from '@/lib/query-invalidation'
import { FRESH } from '@/lib/query-freshness'

const DAY_NUMBERS: Record<string, number> = { Pazartesi: 1, Salı: 2, Çarşamba: 3, Perşembe: 4, Cuma: 5, Cumartesi: 6, Pazar: 7 }

type PersonOption = { id: string; name: string; role: string; isActive: boolean }
type SupervisorPayload = { examId: string; assistantId: string; categoryId: string; confirm?: boolean }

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
    <span key={row.id} className="block">
      <EntityLink kind="person" id={row.assistant.id}>{row.assistant.name}</EntityLink>
      <span className="text-ink-muted">{row.status === 'pending' ? ', yanıt bekliyor' : ', kabul etti'}</span>
    </span>
  ))
  const managerRows = manager
    ? [
        { label: 'Gözetmen sayısı', value: `${exam.supervisors.length} / ${exam.requiredSupervisors}` },
        ...(gap > 0 ? [{ label: 'Eksik', value: <span className="font-medium text-status-pending-ink">{gap} gözetmen eksik</span> }] : []),
        { label: 'Gözetmenler', value: supervisors.length ? supervisors : 'Henüz atanmadı' },
        ...(exam.declined.length ? [{ label: 'Reddedenler', value: exam.declined.map((person) => person.name).join(', ') }] : []),
      ]
    : []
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

// A manager's work on one exam: barem, automatic and manual supervisor assignment (with the same-day confirmation) and
// deletion. Behaviour kept from the old exam card (audit §3); D6 turns the controls into the supervisor form.
export function ExamManagerTools({ exam, onDeleted }: { exam: CalendarExam; onDeleted: () => void }) {
  const { department } = usePortalContext()
  const queryClient = useQueryClient()
  const people = useQuery({
    queryKey: peopleKeys.options(department),
    queryFn: () => apiFetch<PersonOption[]>(`/api/people?department=${department}&mode=options`),
    staleTime: FRESH.long,
  })
  const categories = useQuery({
    queryKey: categoryKeys.all,
    queryFn: () => apiFetch<(BaremCategory & { isActive: boolean })[]>('/api/categories'),
    select: (items) => items.filter((item) => item.isActive),
    staleTime: FRESH.long,
  })
  const gap = Math.max(0, exam.requiredSupervisors - exam.supervisors.length)
  const [candidate, setCandidate] = useState('')
  const barem = useMemo(() => examBaremOptions(categories.data ?? [], exam), [categories.data, exam])
  const [chosenCategory, setChosenCategory] = useState('')
  const categoryId = chosenCategory || (exam.categoryId && barem.options.some((option) => option.id === exam.categoryId) ? exam.categoryId : barem.suggestedId) || ''
  const candidates = (people.data ?? []).filter((person) => person.isActive && ['user', 'admin'].includes(person.role) && !exam.supervisors.some((item) => item.assistantId === person.id))
  const [confirmSupervisor, setConfirmSupervisor] = useState<{ payload: SupervisorPayload; message: string } | null>(null)
  const [deleting, setDeleting] = useState(false)

  const post = <T,>(url: string, body: unknown) => apiFetch<T>(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  const assign = useMutation({
    mutationFn: (payload: { examId: string; categoryId: string }) => post<{ message: string }>('/api/supervisor-assign', payload),
    onSuccess: async (data) => { await invalidateFor(queryClient, 'supervisorAssigned', department); toast.success(data.message) },
    onError: (error) => toast.error(error.message),
  })
  const addSupervisor = useMutation({
    mutationFn: (payload: SupervisorPayload) => post<{ message: string }>('/api/exam-supervisors', payload),
    onSuccess: async (data) => { setConfirmSupervisor(null); await invalidateFor(queryClient, 'supervisorAssigned', department); toast.success(data.message) },
    onError: (error, payload) => {
      if (error instanceof ApiError && error.code === 'CONFIRM_REQUIRED') { setConfirmSupervisor({ payload, message: error.message }); return }
      toast.error(error.message)
    },
  })
  const deleteExam = useMutation({
    mutationFn: (id: string) => apiFetch<{ message: string }>(`/api/exams?id=${id}`, { method: 'DELETE' }),
    onSuccess: async (data) => {
      setDeleting(false)
      await invalidateFor(queryClient, 'examChanged', department)
      toast.success(data.message)
      onDeleted()
    },
    onError: (error) => toast.error(error.message),
  })
  const pendingCount = exam.supervisors.filter((item) => item.status === 'pending').length
  const acceptedCount = exam.supervisors.filter((item) => item.status === 'accepted').length

  return (
    <div className="flex flex-col gap-3">
      {gap > 0 && (
        <>
          <div className="flex flex-col gap-1">
            <Label htmlFor={`barem-${exam.id}`} className="text-meta text-ink-muted">Puan baremi (atanacak gözetmenlere yazılır)</Label>
            <select id={`barem-${exam.id}`} value={categoryId} onChange={(event) => setChosenCategory(event.target.value)} className="h-11 w-full rounded-control border border-control-border bg-surface px-3 text-body">
              {!barem.options.length && <option value="">Barem bulunamadı</option>}
              {barem.options.map((option) => <option key={option.id} value={option.id}>{option.name} · {option.points} puan{option.suggested ? ' (önerilen)' : ''}</option>)}
            </select>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
            <Button type="button" variant="secondary" disabled={assign.isPending || !categoryId} onClick={() => assign.mutate({ examId: exam.id, categoryId })}>
              {assign.isPending && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}Uygun gözetmenleri ata
            </Button>
            <div className="flex min-w-0 gap-2">
              <select aria-label={`${exam.courseCode} için gözetmen seç`} value={candidate} onChange={(event) => setCandidate(event.target.value)} className="h-11 min-w-0 flex-1 rounded-control border border-control-border bg-surface px-3 text-body">
                <option value="">Kişi seçin</option>
                {candidates.map((person) => <option key={person.id} value={person.id}>{person.name}</option>)}
              </select>
              <Button type="button" variant="secondary" disabled={!candidate || !categoryId || addSupervisor.isPending} onClick={() => { addSupervisor.mutate({ examId: exam.id, assistantId: candidate, categoryId }); setCandidate('') }}>
                {addSupervisor.isPending && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}Gözetmen ekle
              </Button>
            </div>
          </div>
        </>
      )}
      <Button type="button" variant="ghost" className="self-start text-danger" onClick={() => setDeleting(true)}>Sınavı sil</Button>

      <AlertDialog open={Boolean(confirmSupervisor)} onOpenChange={(open) => !open && setConfirmSupervisor(null)}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Aynı gün başka sınav</AlertDialogTitle><AlertDialogDescription>{confirmSupervisor?.message}</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Vazgeç</AlertDialogCancel>
            <AlertDialogAction disabled={addSupervisor.isPending} onClick={(event) => { event.preventDefault(); if (confirmSupervisor) addSupervisor.mutate({ ...confirmSupervisor.payload, confirm: true }) }}>
              {addSupervisor.isPending && <LoaderCircle className="size-4 animate-spin" />}Yine de ata
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <AlertDialog open={deleting} onOpenChange={setDeleting}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Sınavı sil?</AlertDialogTitle>
            <AlertDialogDescription>
              {examTitle(exam)} takvimden silinecek. {pendingCount ? `${pendingCount} bekleyen gözetmenlik görevi kaldırılacak (puan verilmemişti). ` : ''}{acceptedCount ? `${acceptedCount} kabul edilmiş görev ve puanı korunacak; puanı düşürmek gerekiyorsa görevi Görevler ekranından ayrıca silin.` : ''}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Vazgeç</AlertDialogCancel>
            <AlertDialogAction className="bg-danger text-on-accent hover:bg-danger/90" disabled={deleteExam.isPending} onClick={(event) => { event.preventDefault(); deleteExam.mutate(exam.id) }}>
              {deleteExam.isPending && <LoaderCircle className="size-4 animate-spin" />}Sınavı sil
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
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
      {manager && <ExamManagerTools exam={exam.data} onDeleted={onDeleted} />}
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
