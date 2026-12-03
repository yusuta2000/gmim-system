'use client'

import { useId, useRef, useState, type RefObject } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Check, ChevronDown, MoreHorizontal } from 'lucide-react'
import { Field, FieldDescription, FieldLabel } from '@ui-sdk/react/field'
import { Select, SelectContent, SelectEmpty, SelectGroup, SelectGroupLabel, SelectInput, SelectItem, SelectItemIndicator, SelectList, SelectTrigger, SelectValue } from '@ui-sdk/react/select'
import { toast } from 'sonner'
import { DecisionDialog, Menu } from '@/components/design-system'
import { usePortalContext } from '@/components/app-shell/portal-context'
import { Button } from '@/components/ui/button'
import { peopleKeys } from '@/features/people/queries/people-keys'
import { availabilityLabel, rankCandidates } from '@/features/calendar/availability'
import { controlClass } from '@/features/calendar/components/exam-form'
import { isConflict, refreshExam } from '@/features/calendar/components/exam-refresh'
import { useCalendarExams, useWeeklySchedule } from '@/features/calendar/queries/use-calendar'
import type { CalendarExam, CalendarSupervisor } from '@/features/calendar/types'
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

// The candidates ranked by whether they are free at this exam's time (spec 2026-12-03 §4): the calendar's own exams and
// weekly programme, so "Gözetmen ekle" and "Değiştir" offer the same list in the same order.
export function useRankedCandidates(exam: CalendarExam, department: string, enabled = true) {
  const people = usePersonOptions(department, enabled)
  const exams = useCalendarExams(department)
  const schedule = useWeeklySchedule(department)
  return { people, ranked: rankCandidates(supervisorCandidates(people.data, exam), exam, exams.data ?? [], schedule.data ?? []) }
}

const itemClass = 'grid cursor-default grid-cols-[1fr_auto] items-center gap-x-3 rounded-control px-3 py-2 outline-none select-none data-highlighted:bg-surface-hover'

function CandidateItem({ person, reason }: { person: PersonOption; reason: string }) {
  const id = useId()
  return (
    <SelectItem value={person.id} label={person.name} aria-labelledby={`${id}-name`} aria-describedby={`${id}-reason`} className={itemClass}>
      <span id={`${id}-name`} className="col-start-1 text-body text-ink">{person.name}</span>
      <span id={`${id}-reason`} className="col-start-1 text-meta text-ink-muted">{reason}</span>
      <SelectItemIndicator className="col-start-2 row-span-2 row-start-1 text-ink"><Check aria-hidden="true" className="size-4" /></SelectItemIndicator>
    </SelectItem>
  )
}

// A candidate picker: free people in one group, busy ones in another, each with why, and a search on top. The list opens
// inside whatever holds the picker (a dialog), so `open` can be controlled to let the holder close the list on Escape.
export function CandidatePicker({ ranked, value, onValueChange, label, ariaLabel, hint, open, onOpenChange, triggerRef }: {
  ranked: ReturnType<typeof rankCandidates<PersonOption>>
  value: string | null
  onValueChange: (value: string | null) => void
  label: string
  // The name a screen reader hears when it should say more than the visible label.
  ariaLabel?: string
  hint?: string
  open?: boolean
  onOpenChange?: (open: boolean) => void
  triggerRef?: RefObject<HTMLButtonElement | null>
}) {
  const free = ranked.filter((row) => row.availability.state === 'free')
  const busy = ranked.filter((row) => row.availability.state !== 'free')
  const [innerOpen, setInnerOpen] = useState(false)
  const ownTrigger = useRef<HTMLButtonElement>(null)
  const trigger = triggerRef ?? ownTrigger
  const isOpen = open ?? innerOpen
  const setOpen = (next: boolean) => { setInnerOpen(next); onOpenChange?.(next) }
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
      {hint && <FieldDescription className="text-meta text-ink-muted">{hint}</FieldDescription>}
      <Select
        value={value}
        onValueChange={onValueChange}
        placeholder="Kişi seçin"
        open={isOpen}
        onOpenChange={setOpen}
      >
        <SelectTrigger ref={trigger} aria-label={ariaLabel} className={cn(controlClass, 'flex items-center justify-between gap-2 text-left')}>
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
  const [pickerOpen, setPickerOpen] = useState(false)
  const pickerTrigger = useRef<HTMLButtonElement>(null)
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
        onOpenChange={(next) => { setReplacing(next); if (!next) { setToId(null); setPickerOpen(false) } }}
        // Radix hears Escape before the list does: while the list is open that Escape is the list's, the next one the dialog's.
        onEscapeKeyDown={(event) => { if (!pickerOpen) return; event.preventDefault(); setPickerOpen(false); pickerTrigger.current?.focus() }}
        returnFocus={returnFocus}
        title="Gözetmeni değiştir"
        description={`${name} çıkarılır; seçilen kişi aynı baremle atanır.`}
        actions={{ primary: { label: 'Değiştir', onClick: () => replace.mutateAsync(false).catch(() => undefined), pending: replace.isPending && !confirm, disabled: !toId } }}
      >
        <CandidatePicker
          label="Yeni gözetmen"
          hint={people.isSuccess && !ranked.length ? 'Atanabilecek başka kişi yok.' : undefined}
          ranked={ranked}
          value={toId}
          onValueChange={setToId}
          open={pickerOpen}
          onOpenChange={setPickerOpen}
          triggerRef={pickerTrigger}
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
