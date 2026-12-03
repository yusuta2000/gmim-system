'use client'

import { useId, useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Check, ChevronDown, MoreHorizontal } from 'lucide-react'
import { Field, FieldDescription, FieldLabel } from '@ui-sdk/react/field'
import { Select, SelectContent, SelectEmpty, SelectGroup, SelectGroupLabel, SelectInput, SelectItem, SelectItemIndicator, SelectList, SelectTrigger, SelectValue } from '@ui-sdk/react/select'
import { toast } from 'sonner'
import { DecisionDialog, Menu } from '@/components/design-system'
import { usePortalContext } from '@/components/app-shell/portal-context'
import { Button } from '@/components/ui/button'
import { peopleKeys } from '@/features/people/queries/people-keys'
import { availabilityLabel, rankCandidates, type SupervisionSlot } from '@/features/calendar/availability'
import { controlClass } from '@/features/calendar/components/exam-form'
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

const itemClass = 'grid cursor-default grid-cols-[1fr_auto] items-center gap-x-3 rounded-control px-3 py-2 outline-none select-none data-highlighted:bg-surface-hover'

// An Escape pressed while a candidate list is open (focus in its search or on its open trigger) belongs to that list.
const listEscape = (event: KeyboardEvent) => !!(event.target as Element | null)?.closest?.('[data-slot="select-content"], [data-slot="select-trigger"][data-open]')

function CandidateItem({ person, reason }: { person: PersonOption; reason: string }) {
  // Select has no description part for an item: the name names it, the reason describes it.
  const id = useId()
  return (
    <SelectItem value={person.id} label={person.name} aria-labelledby={`${id}-name`} aria-describedby={`${id}-reason`} className={itemClass}>
      <span id={`${id}-name`} className="col-start-1 text-body text-ink">{person.name}</span>
      <span id={`${id}-reason`} className="col-start-1 text-meta text-ink-muted">{reason}</span>
      <SelectItemIndicator className="col-start-2 row-span-2 row-start-1 text-ink"><Check aria-hidden="true" className="size-4" /></SelectItemIndicator>
    </SelectItem>
  )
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
  const [isOpen, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  // The field's label names the trigger with aria-labelledby, which beats aria-label: a longer name goes the same way.
  const nameId = useId()
  return (
    <Field
      className="flex min-w-0 flex-1 flex-col gap-1.5"
      // One Escape closes one layer. The record around the list listens on the document, before the list does (ui-sdk
      // opens after it), so the list takes Escape here, in the bubble below the document, and marks it handled.
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !isOpen) return
        event.preventDefault()
        setOpen(false)
        trigger.current?.focus()
      }}
    >
      <FieldLabel className="text-meta font-medium text-ink">{label}</FieldLabel>
      {ariaLabel && <span id={nameId} hidden>{ariaLabel}</span>}
      {(availabilityMessage || hint) && <FieldDescription className="text-meta text-ink-muted">{availabilityMessage || hint}</FieldDescription>}
      <Select
        value={value}
        onValueChange={onValueChange}
        placeholder="Kişi seçin"
        disabled={!!availabilityMessage}
        open={isOpen}
        onOpenChange={setOpen}
      >
        <SelectTrigger ref={trigger} aria-labelledby={ariaLabel ? nameId : undefined} className={cn(controlClass, 'flex items-center justify-between gap-2 text-left')}>
          <SelectValue className="truncate data-placeholder:text-ink-muted" />
          <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-ink-muted" />
        </SelectTrigger>
        <SelectContent className="z-50 flex w-(--anchor-width) max-h-(--available-height) flex-col rounded-panel border border-hairline bg-surface p-1 text-ink shadow-float">
          <SelectInput aria-label="Kişi ara" placeholder="Kişi ara" className="mb-1 h-11 w-full shrink-0 rounded-control border border-control-border bg-surface px-3 text-base text-ink outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dept lg:not-any-pointer-coarse:h-9" />
          <SelectEmpty className="px-3 py-2 text-meta text-ink-muted">Kimse bulunamadı</SelectEmpty>
          <SelectList className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
            {free.length > 0 && (
              <SelectGroup>
                <SelectGroupLabel className="px-3 pt-2 pb-1 text-meta font-medium text-ink-muted">O saatte boş</SelectGroupLabel>
                {free.map(({ person, availability }) => <CandidateItem key={person.id} person={person} reason={availabilityLabel(availability).replace(/^boş, /, '')} />)}
              </SelectGroup>
            )}
            {busy.length > 0 && (
              <SelectGroup>
                <SelectGroupLabel className="px-3 pt-2 pb-1 text-meta font-medium text-ink-muted">Meşgul ya da aynı gün sınavı var</SelectGroupLabel>
                {busy.map(({ person, availability }) => <CandidateItem key={person.id} person={person} reason={availabilityLabel(availability)} />)}
              </SelectGroup>
            )}
          </SelectList>
        </SelectContent>
      </Select>
      {retryAvailability && <Button type="button" variant="secondary" className="self-start" onClick={retryAvailability}>Uygunluğu tekrar yükle</Button>}
    </Field>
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
        onOpenChange={(next) => { setReplacing(next); if (!next) setToId(null) }}
        // Radix hears Escape before the list does: an Escape from the open list is the list's, the next one the dialog's.
        onEscapeKeyDown={(event) => { if (listEscape(event)) event.preventDefault() }}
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
