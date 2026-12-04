'use client'

import { useId, useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ChevronDown, MoreHorizontal } from 'lucide-react'
import { SelectGroup, SelectGroupLabel } from '@ui-sdk/react/select'
import { toast } from 'sonner'
import { DecisionDialog, fieldControl, Menu } from '@/components/design-system'
import { keepPropertySelectEscape, PropertyItem, PropertySelect } from '@/components/design-system/property-select'
import { usePortalContext } from '@/components/app-shell/portal-context'
import { Button } from '@/components/ui/button'
import { peopleKeys } from '@/features/people/queries/people-keys'
import { availabilityLabel, rankCandidates, type SupervisionSlot } from '@/features/calendar/availability'
import { isConflict, refreshExam } from '@/features/calendar/components/exam-refresh'
import { useCalendarExams, useWeeklySchedule } from '@/features/calendar/queries/use-calendar'
import type { CalendarExam, CalendarSupervisor } from '@/features/calendar/types'
import { taskKeys } from '@/features/tasks/queries/task-keys'
import { ApiError, apiFetch } from '@/lib/api-client'
import { FRESH } from '@/lib/query-freshness'
import { cn } from '@/lib/utils'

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

// Adding and replacing a supervisor use the same ranking and wait for all of its inputs.
export function useRankedCandidates(exam: CalendarExam, department: string, enabled = true) {
  const people = usePersonOptions(department, enabled)
  const exams = useCalendarExams(department)
  const schedule = useWeeklySchedule(department)
  const duties = useQuery({
    queryKey: [...taskKeys.department(department), 'exam-supervisor-duties', exam.id, exam.date],
    queryFn: () => apiFetch<SupervisionSlot[]>(`/api/exam-supervisors?examId=${encodeURIComponent(exam.id)}`),
    staleTime: FRESH.short,
    enabled,
  })
  if (!people.data || !exams.data || !schedule.data || !duties.data) {
    const failed = [people, exams, schedule, duties].filter((query) => query.isError)
    return {
      ranked: [],
      availabilityMessage: failed.length ? 'Gözetmen uygunluğu alınamadı.' : 'Gözetmen uygunluğu yükleniyor.',
      retryAvailability: failed.length ? () => failed.forEach((query) => { void query.refetch() }) : undefined,
    }
  }
  return { ranked: rankCandidates(supervisorCandidates(people.data, exam), exam, exams.data, schedule.data, duties.data) }
}

// Free people in one group, busy ones in another, each with why, and a search on top.
export function CandidatePicker({ ranked, value, onValueChange, label, ariaLabel, hint, availabilityMessage, retryAvailability }: {
  ranked: ReturnType<typeof rankCandidates<PersonOption>>
  value: string | null
  onValueChange: (value: string | null) => void
  label: string
  ariaLabel?: string
  hint?: string
  availabilityMessage?: string
  retryAvailability?: () => void
}) {
  const free = ranked.filter((row) => row.availability.state === 'free')
  const busy = ranked.filter((row) => row.availability.state !== 'free')
  const id = useId()
  const hintId = `${id}-hint`
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
      <label htmlFor={id} className="text-label">{label}</label>
      <p id={hintId} role="status" className="text-meta empty:sr-only">{availabilityMessage || hint}</p>
      <PropertySelect
        id={id}
        label={ariaLabel ?? label}
        describedBy={availabilityMessage || hint ? hintId : undefined}
        value={value}
        onValueChange={onValueChange}
        placeholder="Kişi seçin"
        disabled={!!availabilityMessage}
        searchLabel="Kişi ara"
        empty="Kimse bulunamadı"
        className="w-(--anchor-width)"
        triggerClassName={cn(fieldControl, 'flex items-center justify-between gap-2 text-left')}
        suffix={<ChevronDown aria-hidden="true" className="size-4 shrink-0 text-ink-muted" />}
      >
        {free.length > 0 && (
          <SelectGroup>
            <SelectGroupLabel className="px-3 pt-2 pb-1 text-label">O saatte boş</SelectGroupLabel>
            {free.map(({ person, availability }) => <PropertyItem key={person.id} value={person.id} name={person.name} hint={availabilityLabel(availability).replace(/^boş, /, '')} />)}
          </SelectGroup>
        )}
        {busy.length > 0 && (
          <SelectGroup>
            <SelectGroupLabel className="px-3 pt-2 pb-1 text-label">Meşgul ya da aynı gün sınavı var</SelectGroupLabel>
            {busy.map(({ person, availability }) => <PropertyItem key={person.id} value={person.id} name={person.name} hint={availabilityLabel(availability)} />)}
          </SelectGroup>
        )}
      </PropertySelect>
      {retryAvailability && <Button type="button" variant="secondary" className="self-start" onClick={retryAvailability}>Uygunluğu tekrar yükle</Button>}
    </div>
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
  const [toId, setToId] = useState<string | null>(null)
  const [confirm, setConfirm] = useState<{ message: string } | null>(null)
  const candidates = useRankedCandidates(exam, department, replacing || !!confirm)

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
    onSuccess: async (data) => { setReplacing(false); setConfirm(null); setToId(null); await refresh(); toast.success(data.message) },
    onError: (error) => {
      if (error instanceof ApiError && error.code === 'CONFIRM_REQUIRED') { setReplacing(false); setConfirm({ message: error.message }); return }
      return fail(error)
    },
  })

  return (
    <>
      <Menu
        trigger={(
          <Button ref={trigger} type="button" variant="ghost" size="icon" aria-label={`${name} için işlemler`} className="size-11 shrink-0 text-ink-muted lg:not-any-pointer-coarse:size-7">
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
        onOpenChange={(next) => { setReplacing(next); if (!next) setToId(null) }}
        onEscapeKeyDown={keepPropertySelectEscape}
        returnFocus={returnFocus}
        title="Gözetmeni değiştir"
        description={`${name} çıkarılır; seçilen kişi aynı baremle atanır.`}
        actions={{ primary: { label: 'Değiştir', onClick: () => replace.mutateAsync(false).catch(() => undefined), pending: replace.isPending && !confirm, disabled: !candidates.ranked.some(({ person }) => person.id === toId) } }}
      >
        <CandidatePicker
          label="Yeni gözetmen"
          hint={!candidates.ranked.length ? 'Atanabilecek başka kişi yok.' : undefined}
          {...candidates}
          value={toId}
          onValueChange={setToId}
        />
      </DecisionDialog>
      <DecisionDialog
        open={!!confirm}
        onOpenChange={(open) => { if (!open) { setConfirm(null); setToId(null) } }}
        returnFocus={returnFocus}
        title="Aynı gün başka sınav"
        description={confirm?.message}
        actions={{ primary: { label: 'Yine de ata', onClick: () => replace.mutateAsync(true).catch(() => undefined), pending: replace.isPending } }}
      />
    </>
  )
}
