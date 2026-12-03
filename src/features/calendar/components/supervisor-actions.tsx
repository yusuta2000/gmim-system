'use client'

import { useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { MoreHorizontal } from 'lucide-react'
import { toast } from 'sonner'
import { DecisionDialog, Menu } from '@/components/design-system'
import { usePortalContext } from '@/components/app-shell/portal-context'
import { Button } from '@/components/ui/button'
import { peopleKeys } from '@/features/people/queries/people-keys'
import { availabilityLabel, rankCandidates } from '@/features/calendar/availability'
import { controlClass, Field } from '@/features/calendar/components/exam-form'
import { isConflict, refreshExam } from '@/features/calendar/components/exam-refresh'
import { useCalendarExams, useWeeklySchedule } from '@/features/calendar/queries/use-calendar'
import type { CalendarExam, CalendarSupervisor } from '@/features/calendar/types'
import { ApiError, apiFetch } from '@/lib/api-client'
import { FRESH } from '@/lib/query-freshness'

export type PersonOption = { id: string; name: string; role: string; isActive: boolean }

export function usePersonOptions(department: string, enabled = true) {
  return useQuery({
    queryKey: peopleKeys.options(department),
    queryFn: () => apiFetch<PersonOption[]>(`/api/people?department=${department}&mode=options`),
    staleTime: FRESH.long,
    enabled,
  })
}

// Who can supervise this exam: active Ar.Gör and Temsilci who are not on it yet.
export const supervisorCandidates = (people: PersonOption[] | undefined, exam: CalendarExam) =>
  (people ?? []).filter((person) => person.isActive && ['user', 'admin'].includes(person.role) && !exam.supervisors.some((item) => item.assistantId === person.id))

// The candidates ranked by whether they are free at this exam's time (spec 2026-12-03 §4): the calendar's own exams and
// weekly programme, so "Gözetmen ekle" and "Değiştir" offer the same list in the same order.
export function useRankedCandidates(exam: CalendarExam, department: string, enabled = true) {
  const people = usePersonOptions(department, enabled)
  const exams = useCalendarExams(department)
  const schedule = useWeeklySchedule(department)
  return { people, ranked: rankCandidates(supervisorCandidates(people.data, exam), exam, exams.data ?? [], schedule.data ?? []) }
}

// The options of a candidate select: free people in one group, busy ones in another, each with why.
export function CandidateOptions({ ranked }: { ranked: ReturnType<typeof rankCandidates<PersonOption>> }) {
  const free = ranked.filter((row) => row.availability.state === 'free')
  const busy = ranked.filter((row) => row.availability.state !== 'free')
  return (
    <>
      {free.length > 0 && (
        <optgroup label="O saatte boş">
          {free.map(({ person, availability }) => <option key={person.id} value={person.id}>{person.name}, {availabilityLabel(availability).replace(/^boş, /, '')}</option>)}
        </optgroup>
      )}
      {busy.length > 0 && (
        <optgroup label="Meşgul ya da aynı gün sınavı var">
          {busy.map(({ person, availability }) => <option key={person.id} value={person.id}>{person.name}, {availabilityLabel(availability)}</option>)}
        </optgroup>
      )}
    </>
  )
}

// The "⋯" menu on a supervisor's row in the exam record (manager only): replace them, or take them off the exam.
export function SupervisorRowMenu({ exam, row }: { exam: CalendarExam; row: CalendarSupervisor }) {
  const portal = usePortalContext()
  // A dekan can open the other department's exam: its people are the ones to pick from.
  const department = exam.department ?? portal.department
  const queryClient = useQueryClient()
  const name = row.assistant.name
  const pending = row.status === 'pending'
  const trigger = useRef<HTMLButtonElement>(null)
  const [removing, setRemoving] = useState(false)
  const [replacing, setReplacing] = useState(false)
  const [toId, setToId] = useState('')
  const [confirm, setConfirm] = useState<{ message: string } | null>(null)
  const { people, ranked } = useRankedCandidates(exam, department, replacing || !!confirm)

  // The menu has closed by the time a dialog opens, so the dialog cannot tell where focus came from: hand it back to this
  // row's button, or (the row is gone after "Çıkar") to the next row's, or the page heading.
  const returnFocus = () => (trigger.current?.isConnected ? trigger.current : document.querySelector<HTMLElement>('[aria-label$="için işlemler"]'))
  const refresh = () => refreshExam(queryClient, 'supervisorAssigned', department, portal.department, exam.id)
  // A stale task or exam: say so and load the record again, so the screen shows what is true now.
  const fail = async (error: Error) => {
    toast.error(error.message)
    if (!isConflict(error)) return
    setRemoving(false); setReplacing(false); setConfirm(null)
    await refresh()
  }

  const remove = useMutation({
    mutationFn: () => apiFetch<{ message: string }>(`/api/exam-supervisors?examId=${encodeURIComponent(exam.id)}&assistantId=${encodeURIComponent(row.assistantId)}`, { method: 'DELETE' }),
    onSuccess: async (data) => { setRemoving(false); await refresh(); toast.success(data.message) },
    onError: fail,
  })
  const replace = useMutation({
    mutationFn: (confirmed: boolean) => apiFetch<{ message: string }>('/api/exam-supervisors', {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ examId: exam.id, fromAssistantId: row.assistantId, toAssistantId: toId, ...(confirmed ? { confirm: true } : {}) }),
    }),
    onSuccess: async (data) => { setReplacing(false); setConfirm(null); setToId(''); await refresh(); toast.success(data.message) },
    onError: (error) => {
      if (error instanceof ApiError && error.code === 'CONFIRM_REQUIRED') { setReplacing(false); setConfirm({ message: error.message }); return }
      return fail(error)
    },
  })

  return (
    <>
      <Menu
        trigger={(
          <Button ref={trigger} type="button" variant="ghost" size="icon" aria-label={`${name} için işlemler`} className="-my-2 size-11 shrink-0 text-ink-muted lg:not-any-pointer-coarse:size-9">
            <MoreHorizontal aria-hidden="true" className="size-4" />
          </Button>
        )}
        items={[{ label: 'Değiştir', onSelect: () => setReplacing(true) }, { label: 'Çıkar', onSelect: () => setRemoving(true) }]}
      />
      <DecisionDialog
        open={removing}
        onOpenChange={setRemoving}
        returnFocus={returnFocus}
        title={`${name} gözetmenlikten çıkarılsın mı?`}
        description={`${exam.courseCode} sınavındaki gözetmenliği kalkar. ${pending ? 'Görevi kaldırılır, puan verilmemişti.' : 'Kabul ettiği gözetmenliğin puanı düşer.'}`}
        actions={{ danger: true, primary: { label: 'Çıkar', onClick: () => remove.mutateAsync().catch(() => undefined), pending: remove.isPending } }}
      />
      <DecisionDialog
        open={replacing}
        onOpenChange={(next) => { setReplacing(next); if (!next) setToId('') }}
        returnFocus={returnFocus}
        title="Gözetmeni değiştir"
        description={`${name} çıkarılır; seçilen kişi aynı baremle atanır.`}
        actions={{ primary: { label: 'Değiştir', onClick: () => replace.mutateAsync(false).catch(() => undefined), pending: replace.isPending && !confirm, disabled: !toId } }}
      >
        <Field label="Yeni gözetmen" hint={people.isSuccess && !ranked.length ? 'Atanabilecek başka kişi yok.' : undefined}>
          {(p) => (
            <select {...p} value={toId} onChange={(event) => setToId(event.target.value)} className={controlClass}>
              <option value="">Kişi seçin</option>
              <CandidateOptions ranked={ranked} />
            </select>
          )}
        </Field>
      </DecisionDialog>
      <DecisionDialog
        open={!!confirm}
        onOpenChange={(open) => { if (!open) { setConfirm(null); setToId('') } }}
        returnFocus={returnFocus}
        title="Aynı gün başka sınav"
        description={confirm?.message}
        actions={{ primary: { label: 'Yine de ata', onClick: () => replace.mutateAsync(true).catch(() => undefined), pending: replace.isPending } }}
      />
    </>
  )
}
