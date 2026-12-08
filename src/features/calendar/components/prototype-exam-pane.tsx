'use client'

// Prototype only (karar oturumu, 3. tur): a manager's exam in the pane is the work, not the page squeezed into 320 px.
// Head: the title and one line each for when and where (no label column). Then, when supervisors are missing, the
// assignment comes first: "{n} eksik", the next suitable people (the real ranking: free first, fewest supervisions this
// month) each with "Ata", and "Uygun gözetmenleri ata". Then the supervisors with their state. Edit and ⋯ sit in the
// pane's head row (RecordActions). Same endpoints, same confirmation as the record's form (supervisor-form.tsx).

import { useMemo, useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { DecisionDialog, ErrorBlock, RecordActions, RecordMenu, RecordSkeleton, RosterGrid, SectionLabel, Status } from '@/components/design-system'
import { CALENDAR_STATUS_LABEL } from '@/components/design-system/calendar-status'
import { fieldControl } from '@/components/design-system/field'
import { usePortalContext } from '@/components/app-shell/portal-context'
import { EntityLink } from '@/components/entity/entity-link'
import { Button } from '@/components/ui/button'
import { availabilityLabel } from '@/features/calendar/availability'
import { examBaremOptions, type BaremCategory } from '@/features/calendar/barem'
import { ExamEditAction } from '@/features/calendar/components/exam-edit'
import { post } from '@/features/calendar/components/exam-form'
import { examConflict, useExam } from '@/features/calendar/components/exam-record'
import { refreshExam } from '@/features/calendar/components/exam-refresh'
import { CandidatePicker, SupervisorRowMenu, useRankedCandidates } from '@/features/calendar/components/supervisor-actions'
import { useWeeklySchedule } from '@/features/calendar/queries/use-calendar'
import type { CalendarExam } from '@/features/calendar/types'
import { categoryKeys } from '@/features/management/categories/category-keys'
import { ApiError, apiFetch } from '@/lib/api-client'
import { formatDay, formatMissing, formatTimeSlot } from '@/lib/format'
import { invalidateFor } from '@/lib/query-invalidation'
import { FRESH } from '@/lib/query-freshness'

type SupervisorPayload = { examId: string; assistantId: string; categoryId: string; confirm?: boolean }
const SUGGESTED_EXTRA = 2

export function ExamPane({ id, onDeleted }: { id: string; onDeleted: () => void }) {
  const exam = useExam(id)
  if (exam.isPending) return <RecordSkeleton />
  if (exam.isError) return <ErrorBlock message="Sınav alınamadı. Bağlantınızı kontrol edip yeniden deneyin." onRetry={() => exam.refetch()} />
  return <ExamPaneBody exam={exam.data} onDeleted={onDeleted} />
}

function ExamPaneBody({ exam, onDeleted }: { exam: CalendarExam; onDeleted: () => void }) {
  const portal = usePortalContext()
  const department = exam.department ?? portal.department
  const queryClient = useQueryClient()
  const schedule = useWeeklySchedule(department)
  const gap = Math.max(0, exam.requiredSupervisors - exam.supervisors.length)
  const candidates = useRankedCandidates(exam, department, gap > 0)
  const categories = useQuery({
    queryKey: categoryKeys.all,
    queryFn: () => apiFetch<(BaremCategory & { isActive: boolean })[]>('/api/categories'),
    select: (items) => items.filter((item) => item.isActive),
    staleTime: FRESH.long,
    enabled: gap > 0,
  })
  const barem = useMemo(() => examBaremOptions(categories.data ?? [], exam), [categories.data, exam])
  const [chosenCategory, setChosenCategory] = useState('')
  const categoryId = chosenCategory || (exam.categoryId && barem.options.some((option) => option.id === exam.categoryId) ? exam.categoryId : barem.suggestedId) || ''
  const [other, setOther] = useState<string | null>(null)
  const [showOther, setShowOther] = useState(false)
  const [confirmSupervisor, setConfirmSupervisor] = useState<{ payload: SupervisorPayload; message: string } | null>(null)
  const [deleting, setDeleting] = useState(false)
  const more = useRef<HTMLButtonElement>(null)
  const refresh = () => refreshExam(queryClient, 'supervisorAssigned', department, portal.department, exam.id)

  const addSupervisor = useMutation({
    mutationFn: (payload: SupervisorPayload) => post<{ message: string }>('/api/exam-supervisors', payload),
    onSuccess: async (data) => {
      setConfirmSupervisor(null)
      setOther(null)
      await refresh()
      toast.success(data.message)
    },
    onError: (error, payload) => {
      if (error instanceof ApiError && error.code === 'CONFIRM_REQUIRED') {
        setConfirmSupervisor({ payload, message: error.message })
        return
      }
      toast.error(error.message)
    },
  })
  const assignSuitable = useMutation({
    mutationFn: (payload: { examId: string; categoryId: string }) => post<{ message: string }>('/api/supervisor-assign', payload),
    onSuccess: async (data) => { await refresh(); toast.success(data.message) },
    onError: (error) => toast.error(error.message),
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

  const assign = (assistantId: string) => addSupervisor.mutate({ examId: exam.id, assistantId, categoryId })
  const pendingId = addSupervisor.isPending ? addSupervisor.variables?.assistantId : undefined
  const suggested = candidates.ranked.slice(0, gap + SUGGESTED_EXTRA)
  const otherChosen = candidates.ranked.find((row) => row.person.id === other)
  const title = `${exam.courseCode} ${exam.courseName}`
  const where = [exam.classroom, exam.instructor].filter(Boolean).join(', ')
  const pendingCount = exam.supervisors.filter((item) => item.status === 'pending').length
  const acceptedCount = exam.supervisors.filter((item) => item.status === 'accepted').length
  const deleteText = [
    `${title} takvimden silinir.`,
    pendingCount ? `${pendingCount} bekleyen gözetmenlik görevi kaldırılacak (puan verilmemişti).` : '',
    acceptedCount ? `${acceptedCount} kabul edilmiş görev ve puanı korunacak; puanı düşürmek gerekiyorsa görevi Görevler ekranından ayrıca silin.` : '',
  ].filter(Boolean).join(' ')

  return (
    <div data-part="exam-pane" className="flex min-w-0 flex-col gap-6">
      <RecordActions>
        <ExamEditAction exam={exam} />
        <RecordMenu ref={more} label="Sınav işlemleri" items={[{ label: 'Sınavı sil', danger: true, onSelect: () => setDeleting(true) }]} />
      </RecordActions>

      <div className="flex min-w-0 flex-col gap-1">
        <h2 tabIndex={-1} className="text-focus-title text-balance wrap-anywhere focus-visible:outline-none">{title}</h2>
        <p className="text-body">{formatDay(exam.date, 'weekday')}, <span className="whitespace-nowrap">{formatTimeSlot(exam.timeSlot)}</span></p>
        {where && <p className="text-meta wrap-anywhere">{where}</p>}
        {examConflict(exam, schedule.data ?? []) && <p className="text-meta">Program çakışması var</p>}
      </div>

      {gap > 0 && (
        <section aria-labelledby={`ata-${exam.id}`} className="flex min-w-0 flex-col gap-3">
          <div className="flex items-baseline justify-between gap-3">
            <SectionLabel id={`ata-${exam.id}`} className="">Gözetmen ata</SectionLabel>
            <Status status="pending" variant="text" label={formatMissing(gap)} />
          </div>
          {suggested.length ? (
            <ul className="flex flex-col">
              {suggested.map((row) => (
                <li key={row.person.id} data-slot="candidate" className="flex min-h-11 items-center justify-between gap-3 border-b border-hairline py-1.5 last:border-b-0">
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate text-list-title text-ink">{row.person.name}</span>
                    <span className="truncate text-meta">{availabilityLabel(row.availability)}</span>
                  </span>
                  <Button type="button" variant="secondary" size="sm" disabled={!categoryId || addSupervisor.isPending} onClick={() => assign(row.person.id)}>
                    {pendingId === row.person.id && !confirmSupervisor ? 'Atanıyor' : 'Ata'}
                  </Button>
                </li>
              ))}
            </ul>
          ) : (
            <p role="status" className="text-meta">{candidates.availabilityMessage ?? 'Uygun kişi yok.'}</p>
          )}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <Button type="button" variant="secondary" disabled={assignSuitable.isPending || !categoryId} onClick={() => assignSuitable.mutate({ examId: exam.id, categoryId })}>
              {assignSuitable.isPending ? 'Atanıyor' : `Uygun ${gap} kişiyi ata`}
            </Button>
            <Button type="button" variant="link" className="px-0" aria-expanded={showOther} onClick={() => setShowOther((open) => !open)}>
              Başka birini seç
            </Button>
          </div>
          {showOther && (
            <div className="flex min-w-0 flex-col gap-2">
              <CandidatePicker label="Gözetmen" ariaLabel={`${exam.courseCode} için gözetmen seç`} {...candidates} value={other} onValueChange={setOther} />
              <p aria-live="polite" className="text-meta empty:hidden">{otherChosen && `${otherChosen.person.name}: ${availabilityLabel(otherChosen.availability)}.`}</p>
              <Button type="button" variant="secondary" className="self-start" disabled={!otherChosen || !categoryId || addSupervisor.isPending} onClick={() => otherChosen && assign(otherChosen.person.id)}>
                Gözetmen ekle
              </Button>
            </div>
          )}
          <label className="flex min-w-0 flex-col gap-1.5">
            <span className="text-meta">Puan baremi: atanacak kişilere yazılır</span>
            <select value={categoryId} onChange={(event) => setChosenCategory(event.target.value)} className={fieldControl}>
              {!barem.options.length && <option value="">Barem bulunamadı</option>}
              {barem.options.map((option) => <option key={option.id} value={option.id}>{option.name}, {option.points} puan{option.suggested ? ' (önerilen)' : ''}</option>)}
            </select>
          </label>
        </section>
      )}

      <section aria-labelledby={`gozetmen-${exam.id}`} className="flex min-w-0 flex-col gap-2">
        <div className="flex items-baseline justify-between gap-3">
          <SectionLabel id={`gozetmen-${exam.id}`} className="">Gözetmenler</SectionLabel>
          <span className="text-meta tabular-nums">{exam.supervisors.length} / {exam.requiredSupervisors}</span>
        </div>
        {exam.supervisors.length ? exam.supervisors.map((row) => (
          <span key={row.id} data-slot="supervisor-row" className="flex min-h-8 items-center justify-between gap-2">
            <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
              <span className="min-w-0 text-list-title text-ink"><EntityLink kind="person" id={row.assistant.id}>{row.assistant.name}</EntityLink></span>
              <span className="sr-only">, </span>
              <span className="inline-flex items-center gap-1 text-meta">
                <RosterGrid.StatusIcon status={row.status} />
                <span>{CALENDAR_STATUS_LABEL[row.status]}</span>
              </span>
            </span>
            <SupervisorRowMenu exam={exam} row={row} />
          </span>
        )) : <p className="text-meta">Henüz atanmadı</p>}
        {exam.declined.map((person) => (
          <span key={person.id} data-slot="declined-row" className="flex min-h-8 flex-wrap items-center gap-x-2 gap-y-0.5">
            <span className="min-w-0 text-list-title text-ink"><EntityLink kind="person" id={person.id}>{person.name}</EntityLink></span>
            <span className="sr-only">, </span>
            <span className="inline-flex items-center gap-1 text-meta"><RosterGrid.StatusIcon status="rejected" /><span>reddetti</span></span>
          </span>
        ))}
      </section>

      {exam.notes && <p className="text-body whitespace-pre-line wrap-anywhere">{exam.notes}</p>}

      <DecisionDialog
        open={!!confirmSupervisor}
        onOpenChange={(open) => { if (!open) setConfirmSupervisor(null) }}
        title="Aynı gün başka sınav"
        description={confirmSupervisor?.message}
        actions={{ primary: { label: 'Yine de ata', onClick: () => (confirmSupervisor ? addSupervisor.mutateAsync({ ...confirmSupervisor.payload, confirm: true }).catch(() => undefined) : undefined), pending: addSupervisor.isPending } }}
      />
      <DecisionDialog
        open={deleting}
        onOpenChange={setDeleting}
        returnFocus={() => more.current}
        title="Bu sınav silinsin mi?"
        description={deleteText}
        actions={{ danger: true, primary: { label: 'Sınavı sil', onClick: () => deleteExam.mutateAsync(exam.id).catch(() => undefined), pending: deleteExam.isPending } }}
      />
    </div>
  )
}
