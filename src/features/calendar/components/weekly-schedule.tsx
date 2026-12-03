'use client'

import { useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { DecisionDialog, EmptyLine, ErrorBlock, ListSkeleton, SectionLabel } from '@/components/design-system'
import { Button } from '@/components/ui/button'
import { peopleKeys } from '@/features/people/queries/people-keys'
import { Field, fieldControl } from '@/components/design-system/field'
import { post } from '@/features/calendar/components/exam-form'
import { useWeeklySchedule } from '@/features/calendar/queries/use-calendar'
import type { WeeklyScheduleEntry } from '@/features/calendar/types'
import { apiFetch } from '@/lib/api-client'
import { formatTimeSlot } from '@/lib/format'
import { invalidateFor } from '@/lib/query-invalidation'
import { FRESH } from '@/lib/query-freshness'

const DAY_NAMES: Record<number, string> = { 1: 'Pazartesi', 2: 'Salı', 3: 'Çarşamba', 4: 'Perşembe', 5: 'Cuma', 6: 'Cumartesi', 7: 'Pazar' }

type PersonOption = { id: string; name: string; role: string; isActive: boolean }

// The weekly programme (audit §2): one section per day, a row per entry with the start time in a 56px tabular column.
// The API gives an Ar.Gör only their own entries (ADR-0002), so their rows carry no name; a manager sees whose it is.
export function WeeklySchedule({ department, manager }: { department: string; manager: boolean }) {
  const queryClient = useQueryClient()
  const schedule = useWeeklySchedule(department)
  const [removing, setRemoving] = useState<WeeklyScheduleEntry | null>(null)
  const remove = useMutation({
    mutationFn: (id: string) => apiFetch(`/api/weekly-schedule?id=${id}`, { method: 'DELETE' }),
    onSuccess: async () => { setRemoving(null); await invalidateFor(queryClient, 'scheduleChanged', department); toast.success('Program kaydı silindi') },
    onError: (error) => toast.error(error.message),
  })

  if (schedule.isPending) return <div role="status" aria-label="Haftalık program yükleniyor"><ListSkeleton /></div>
  if (schedule.isError) return <ErrorBlock message={`Haftalık program yüklenemedi. ${schedule.error.message}`} onRetry={() => schedule.refetch()} />
  if (!schedule.data.length) return <EmptyLine text={manager ? 'Haftalık program kaydı yok. Program ekle ile ekleyebilirsiniz.' : 'Haftalık program kaydı yok.'} />

  return (
    <div className="flex flex-col gap-8 lg:gap-10">
      {Object.entries(DAY_NAMES).map(([dayNumber, dayName]) => {
        const entries = schedule.data.filter((entry) => entry.dayOfWeek === Number(dayNumber)).sort((a, b) => a.timeSlot.localeCompare(b.timeSlot))
        if (!entries.length) return null
        return (
          <section key={dayNumber} aria-label={dayName} className="max-w-180">
            <SectionLabel>{dayName}</SectionLabel>
            <ul>
              {entries.map((entry) => (
                <li key={entry.id} className="group/entry flex list-none items-center gap-3">
                  <span className="grid min-w-0 flex-1 grid-cols-[56px_minmax(0,1fr)] items-baseline gap-x-3 border-b border-hairline py-3.5 group-last/entry:border-transparent lg:py-2.5">
                    <span data-numeric="true" className="text-list-title tabular-nums">{entry.timeSlot.split(/\s*[-–]\s*/)[0]}</span>
                    <span className="flex min-w-0 flex-col gap-1">
                      <span title={entry.description} className="truncate text-list-title text-ink">{entry.description}</span>
                      <span className="text-meta [overflow-wrap:anywhere]">{manager ? `${entry.assistant.name}, ${formatTimeSlot(entry.timeSlot)}` : formatTimeSlot(entry.timeSlot)}</span>
                    </span>
                  </span>
                  {manager && (
                    <Button type="button" variant="ghost" size="icon" aria-label={`${entry.description} programını sil`} onClick={() => setRemoving(entry)}>
                      <Trash2 className="size-4" />
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )
      })}
      <DecisionDialog
        open={!!removing}
        onOpenChange={(open) => { if (!open) setRemoving(null) }}
        title="Program kaydı silinsin mi?"
        description={removing ? `${removing.assistant.name}, ${DAY_NAMES[removing.dayOfWeek]} ${formatTimeSlot(removing.timeSlot)}: ${removing.description}. Bu kayıt sınav çakışması denetiminden de çıkar.` : undefined}
        actions={{ danger: true, primary: { label: 'Kaydı sil', onClick: () => (removing ? remove.mutateAsync(removing.id).catch(() => undefined) : undefined), pending: remove.isPending } }}
      />
    </div>
  )
}

type ScheduleErrors = Partial<Record<'assistantId' | 'dayOfWeek' | 'start' | 'end' | 'description', string>>

// "Program ekle": whose, which weekday, from when to when, and what. The server checks clashes when it saves.
export function ScheduleForm({ department, open, onOpenChange }: { department: string; open: boolean; onOpenChange: (open: boolean) => void }) {
  const queryClient = useQueryClient()
  const form = useRef<HTMLFormElement>(null)
  const [errors, setErrors] = useState<ScheduleErrors>({})
  const people = useQuery({
    queryKey: peopleKeys.options(department),
    queryFn: () => apiFetch<PersonOption[]>(`/api/people?department=${department}&mode=options`),
    enabled: open,
    staleTime: FRESH.long,
  })
  const create = useMutation({
    mutationFn: (payload: Record<string, unknown>) => post('/api/weekly-schedule', payload),
    onSuccess: async () => { await invalidateFor(queryClient, 'scheduleChanged', department); onOpenChange(false); toast.success('Program kaydı eklendi') },
    onError: (error) => toast.error(error.message),
  })

  function submit() {
    const data = new FormData(form.current!)
    const text = (name: string) => String(data.get(name) ?? '').trim()
    const found: ScheduleErrors = {}
    if (!text('assistantId')) found.assistantId = 'Kişiyi seçin.'
    if (!text('dayOfWeek')) found.dayOfWeek = 'Günü seçin.'
    if (!text('start')) found.start = 'Başlangıç saatini seçin.'
    if (!text('end')) found.end = 'Bitiş saatini seçin.'
    else if (text('start') && text('end') <= text('start')) found.end = 'Bitiş, başlangıçtan sonra olmalı.'
    if (!text('description')) found.description = 'Ders ya da açıklamayı yazın.'
    setErrors(found)
    if (Object.keys(found).length) {
      form.current!.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
      return
    }
    return create.mutateAsync({ assistantId: text('assistantId'), dayOfWeek: Number(text('dayOfWeek')), timeSlot: `${text('start')}-${text('end')}`, description: text('description') }).catch(() => undefined)
  }

  const options = people.data?.filter((person) => person.isActive && ['user', 'admin'].includes(person.role)) ?? []
  return (
    <DecisionDialog
      open={open}
      onOpenChange={(next) => { if (!next) setErrors({}); onOpenChange(next) }}
      title="Haftalık program kaydı"
      description="Çakışma kontrolü kayıt sırasında sunucuda yapılır."
      actions={{ primary: { label: 'Kaydet', onClick: submit, pending: create.isPending, disabled: people.isError } }}
    >
      <form ref={form} noValidate onSubmit={(event) => { event.preventDefault(); void submit() }} className="grid gap-4 lg:grid-cols-2">
        <div className="lg:col-span-2">
          <Field label="Araştırma görevlisi" error={errors.assistantId ?? (people.isError ? 'Personel listesi alınamadı. Pencereyi kapatıp yeniden deneyin.' : undefined)}>
            {(p) => (
              <select {...p} name="assistantId" defaultValue="" disabled={people.isPending} className={fieldControl}>
                <option value="">{people.isPending ? 'Yükleniyor' : 'Kişi seçin'}</option>
                {options.map((person) => <option key={person.id} value={person.id}>{person.name}</option>)}
              </select>
            )}
          </Field>
        </div>
        <Field label="Gün" error={errors.dayOfWeek}>
          {(p) => (
            <select {...p} name="dayOfWeek" defaultValue="" className={fieldControl}>
              <option value="">Gün seçin</option>
              {Object.entries(DAY_NAMES).map(([key, day]) => <option key={key} value={key}>{day}</option>)}
            </select>
          )}
        </Field>
        <span aria-hidden="true" className="max-lg:hidden" />
        <Field label="Başlangıç" error={errors.start}>{(p) => <input {...p} name="start" type="time" className={fieldControl} />}</Field>
        <Field label="Bitiş" error={errors.end}>{(p) => <input {...p} name="end" type="time" className={fieldControl} />}</Field>
        <div className="lg:col-span-2">
          <Field label="Ders veya açıklama" error={errors.description}>{(p) => <input {...p} name="description" className={fieldControl} />}</Field>
        </div>
        <button type="submit" hidden />
      </form>
    </DecisionDialog>
  )
}
