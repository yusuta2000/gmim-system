'use client'

import { useMemo, useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { DecisionDialog, RecordActions, RecordMenu, SectionLabel } from '@/components/design-system'
import { usePortalContext } from '@/components/app-shell/portal-context'
import { Button } from '@/components/ui/button'
import { categoryKeys } from '@/features/management/categories/category-keys'
import { availabilityLabel } from '@/features/calendar/availability'
import { examBaremOptions, type BaremCategory } from '@/features/calendar/barem'
import { ExamEditAction } from '@/features/calendar/components/exam-edit'
import { keepPropertySelectEscape } from '@/components/design-system/property-select'
import { Field, fieldControl } from '@/components/design-system/field'
import { post } from '@/features/calendar/components/exam-form'
import { refreshExam } from '@/features/calendar/components/exam-refresh'
import { CandidatePicker, useRankedCandidates } from '@/features/calendar/components/supervisor-actions'
import type { CalendarExam } from '@/features/calendar/types'
import { ApiError, apiFetch } from '@/lib/api-client'
import { invalidateFor } from '@/lib/query-invalidation'
import { FRESH } from '@/lib/query-freshness'

type SupervisorPayload = { examId: string; assistantId: string; categoryId: string; confirm?: boolean }

const examTitle = (exam: Pick<CalendarExam, 'courseCode' | 'courseName'>) => `${exam.courseCode} ${exam.courseName}`

function useSupervisorAssignment({ exam, enabled, initialAssigneeId, onAssigned, onConfirmRequired }: {
  exam: CalendarExam
  enabled: boolean
  initialAssigneeId?: string
  onAssigned?: () => void
  onConfirmRequired?: () => void
}) {
  const portal = usePortalContext()
  // A dekan can open the other department's exam: its people are the ones to assign.
  const department = exam.department ?? portal.department
  const queryClient = useQueryClient()
  const candidates = useRankedCandidates(exam, department, enabled)
  const categories = useQuery({
    queryKey: categoryKeys.all,
    queryFn: () => apiFetch<(BaremCategory & { isActive: boolean })[]>('/api/categories'),
    select: (items) => items.filter((item) => item.isActive),
    staleTime: FRESH.long,
    enabled,
  })
  const initialId = initialAssigneeId ?? null
  const [candidate, setCandidate] = useState<string | null>(initialId)
  const [chosenCategory, setChosenCategory] = useState('')
  const [prevKey, setPrevKey] = useState({ enabled, examId: exam.id, initialId })
  if (prevKey.enabled !== enabled || prevKey.examId !== exam.id || prevKey.initialId !== initialId) {
    setPrevKey({ enabled, examId: exam.id, initialId })
    if (enabled) {
      setCandidate(initialId)
      setChosenCategory('')
    }
  }
  const barem = useMemo(() => examBaremOptions(categories.data ?? [], exam), [categories.data, exam])
  const categoryId = chosenCategory || (exam.categoryId && barem.options.some((option) => option.id === exam.categoryId) ? exam.categoryId : barem.suggestedId) || ''
  const chosen = candidates.ranked.find((row) => row.person.id === candidate)
  const [confirmSupervisor, setConfirmSupervisor] = useState<{ payload: SupervisorPayload; message: string } | null>(null)
  const refreshSupervisors = () => refreshExam(queryClient, 'supervisorAssigned', department, portal.department, exam.id)

  const addSupervisor = useMutation({
    mutationFn: (payload: SupervisorPayload) => post<{ message: string }>('/api/exam-supervisors', payload),
    onSuccess: async (data) => {
      setConfirmSupervisor(null)
      setCandidate(null)
      await refreshSupervisors()
      toast.success(data.message)
      onAssigned?.()
    },
    onError: (error, payload) => {
      if (error instanceof ApiError && error.code === 'CONFIRM_REQUIRED') {
        onConfirmRequired?.()
        setConfirmSupervisor({ payload, message: error.message })
        return
      }
      toast.error(error.message)
    },
  })

  return {
    department, queryClient, candidates, barem, categoryId, setChosenCategory,
    candidate, setCandidate, chosen, confirmSupervisor, setConfirmSupervisor,
    addSupervisor, refreshSupervisors,
  }
}

// A manager's work on one exam (audit §3, kept as it was): the barem is suggested from the exam and can be changed;
// suitable supervisors are assigned automatically or one is chosen; a same-day duty asks "Yine de ata"; deleting says
// what happens to the supervision tasks. Nothing here is shown to an Ar.Gör: the record draws it only for a manager.
export function SupervisorForm({ exam, onDeleted, initialAssigneeId }: {
  exam: CalendarExam
  onDeleted: () => void
  initialAssigneeId?: string
}) {
  const gap = Math.max(0, exam.requiredSupervisors - exam.supervisors.length)
  const {
    department, queryClient, candidates, barem, categoryId, setChosenCategory,
    candidate, setCandidate, chosen, confirmSupervisor, setConfirmSupervisor,
    addSupervisor, refreshSupervisors,
  } = useSupervisorAssignment({ exam, enabled: gap > 0, initialAssigneeId })
  const [deleting, setDeleting] = useState(false)
  const more = useRef<HTMLButtonElement>(null)

  const assign = useMutation({
    mutationFn: (payload: { examId: string; categoryId: string }) => post<{ message: string }>('/api/supervisor-assign', payload),
    onSuccess: async (data) => { await refreshSupervisors(); toast.success(data.message) },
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
  const pendingCount = exam.supervisors.filter((item) => item.status === 'pending').length
  const acceptedCount = exam.supervisors.filter((item) => item.status === 'accepted').length
  const deleteText = [
    `${examTitle(exam)} takvimden silinir.`,
    pendingCount ? `${pendingCount} bekleyen gözetmenlik görevi kaldırılacak (puan verilmemişti).` : '',
    acceptedCount ? `${acceptedCount} kabul edilmiş görev ve puanı korunacak; puanı düşürmek gerekiyorsa görevi Görevler ekranından ayrıca silin.` : '',
  ].filter(Boolean).join(' ')

  return (
    <div className="flex flex-col gap-8 empty:hidden">
      <RecordActions>
        <ExamEditAction exam={exam} />
        <RecordMenu ref={more} label="Sınav işlemleri" items={[{ label: 'Sınavı sil', danger: true, onSelect: () => setDeleting(true) }]} />
      </RecordActions>
      {gap > 0 && (
        <section aria-label="Gözetmen ata" className="flex flex-col gap-4">
          <SectionLabel>Gözetmen ata</SectionLabel>
          <Field label="Puan baremi" hint="Atanacak gözetmenlere bu barem yazılır.">
            {(p) => (
              <select {...p} value={categoryId} onChange={(event) => setChosenCategory(event.target.value)} className={fieldControl}>
                {!barem.options.length && <option value="">Barem bulunamadı</option>}
                {barem.options.map((option) => <option key={option.id} value={option.id}>{option.name}, {option.points} puan{option.suggested ? ' (önerilen)' : ''}</option>)}
              </select>
            )}
          </Field>
          <div className="flex min-w-0 flex-col gap-2 lg:flex-row lg:items-end">
            <CandidatePicker label="Gözetmen" ariaLabel={`${exam.courseCode} için gözetmen seç`} {...candidates} value={candidate} onValueChange={setCandidate} />
            <Button type="button" variant="secondary" className="self-start lg:self-end" disabled={!chosen || !categoryId || addSupervisor.isPending} onClick={() => chosen && addSupervisor.mutate({ examId: exam.id, assistantId: chosen.person.id, categoryId })}>
              {addSupervisor.isPending && !confirmSupervisor ? 'Gönderiliyor' : 'Gözetmen ekle'}
            </Button>
          </div>
          {/* Always in the page, so the first choice is announced too; empty, it takes back the gap above it. */}
          <p aria-live="polite" className="-mt-2 text-meta empty:-mt-4">{chosen && `${chosen.person.name}: ${availabilityLabel(chosen.availability)}.`}</p>
          <div className="flex flex-col items-start gap-1.5">
            <Button type="button" variant="secondary" disabled={assign.isPending || !categoryId} onClick={() => assign.mutate({ examId: exam.id, categoryId })}>
              {assign.isPending ? 'Gönderiliyor' : 'Uygun gözetmenleri ata'}
            </Button>
            <p className="text-meta">Sıradaki en düşük puanlı ve o saatte programı boş kişiler atanır.</p>
          </div>
        </section>
      )}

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

// Standalone supervisor-assignment dialog (pencere / DecisionDialog) for opening from a calendar cell menu with a
// prefilled person while keeping the same barem suggestion, availability warnings and same-day confirmation.
export function SupervisorAssignDialog({ exam, open, onOpenChange, initialAssigneeId }: {
  exam: CalendarExam
  open: boolean
  onOpenChange: (open: boolean) => void
  initialAssigneeId?: string
}) {
  const {
    candidates, barem, categoryId, setChosenCategory,
    candidate, setCandidate, chosen, confirmSupervisor, setConfirmSupervisor,
    addSupervisor,
  } = useSupervisorAssignment({
    exam,
    enabled: open,
    initialAssigneeId,
    onAssigned: () => onOpenChange(false),
    onConfirmRequired: () => onOpenChange(false),
  })

  return (
    <>
      <DecisionDialog
        open={open}
        onOpenChange={onOpenChange}
        onEscapeKeyDown={keepPropertySelectEscape}
        title="Gözetmen ata"
        description={examTitle(exam)}
        actions={{
          primary: {
            label: 'Gözetmen ekle',
            onClick: () => (chosen && categoryId
              ? addSupervisor.mutateAsync({ examId: exam.id, assistantId: chosen.person.id, categoryId }).catch(() => undefined)
              : undefined),
            pending: addSupervisor.isPending && !confirmSupervisor,
            disabled: !chosen || !categoryId,
          },
        }}
      >
        <div className="flex flex-col gap-4">
          <Field label="Puan baremi" hint="Atanacak gözetmenlere bu barem yazılır.">
            {(p) => (
              <select {...p} value={categoryId} onChange={(event) => setChosenCategory(event.target.value)} className={fieldControl}>
                {!barem.options.length && <option value="">Barem bulunamadı</option>}
                {barem.options.map((option) => <option key={option.id} value={option.id}>{option.name}, {option.points} puan{option.suggested ? ' (önerilen)' : ''}</option>)}
              </select>
            )}
          </Field>
          <CandidatePicker label="Gözetmen" ariaLabel={`${exam.courseCode} için gözetmen seç`} {...candidates} value={candidate} onValueChange={setCandidate} />
          <p aria-live="polite" className="-mt-2 text-meta empty:hidden">{chosen && `${chosen.person.name}: ${availabilityLabel(chosen.availability)}.`}</p>
        </div>
      </DecisionDialog>
      <DecisionDialog
        open={!!confirmSupervisor}
        onOpenChange={(next) => { if (!next) setConfirmSupervisor(null) }}
        title="Aynı gün başka sınav"
        description={confirmSupervisor?.message}
        actions={{ primary: { label: 'Yine de ata', onClick: () => (confirmSupervisor ? addSupervisor.mutateAsync({ ...confirmSupervisor.payload, confirm: true }).catch(() => undefined) : undefined), pending: addSupervisor.isPending } }}
      />
    </>
  )
}
