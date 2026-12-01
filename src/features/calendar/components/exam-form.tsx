'use client'

import { useId, useRef, useState, type ReactNode } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { DecisionDialog } from '@/components/design-system'
import { apiFetch } from '@/lib/api-client'
import { invalidateFor } from '@/lib/query-invalidation'
import { cn } from '@/lib/utils'

const DAY_NAMES = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi']
// The weekday an exam is stored with, from its date ('YYYY-MM-DD' is a calendar day, read in UTC so it never shifts).
export const dayNameOf = (date: string) => DAY_NAMES[new Date(`${date}T00:00:00Z`).getUTCDay()]

export const controlClass = 'h-11 w-full min-w-0 rounded-control border border-control-border bg-surface px-3 text-body text-ink outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dept disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-danger lg:h-9'

// One form field (spec 4.0): the label above, the control, a hint, and the error under it as an alert.
export function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: (props: { id: string; 'aria-invalid'?: true; 'aria-describedby'?: string }) => ReactNode }) {
  const id = useId()
  const described = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="text-meta font-medium text-ink">{label}</label>
      {hint && <p id={`${id}-hint`} className="text-meta text-ink-muted">{hint}</p>}
      {children({ id, 'aria-invalid': error ? true : undefined, 'aria-describedby': described })}
      {error && <p id={`${id}-error`} role="alert" className="text-meta text-danger">{error}</p>}
    </div>
  )
}

export const post = <T,>(url: string, body: unknown) => apiFetch<T>(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })

type ExamErrors = Partial<Record<'courseCode' | 'courseName' | 'date' | 'start' | 'end' | 'requiredSupervisors', string>>

function validate(data: FormData): ExamErrors {
  const text = (name: string) => String(data.get(name) ?? '').trim()
  const errors: ExamErrors = {}
  if (!text('courseCode')) errors.courseCode = 'Ders kodunu yazın.'
  if (!text('courseName')) errors.courseName = 'Ders adını yazın.'
  if (!text('date')) errors.date = 'Sınav tarihini seçin.'
  if (!text('start')) errors.start = 'Başlangıç saatini seçin.'
  if (!text('end')) errors.end = 'Bitiş saatini seçin.'
  else if (text('start') && text('end') <= text('start')) errors.end = 'Bitiş, başlangıçtan sonra olmalı.'
  const required = Number(text('requiredSupervisors'))
  if (!Number.isInteger(required) || required < 1 || required > 20) errors.requiredSupervisors = '1 ile 20 arasında bir sayı yazın.'
  return errors
}

// "Sınav ekle" (canvas: a dialog on desktop, a bottom sheet on the phone). Date and times are native pickers; the
// weekday is read from the date, so it can never disagree with it.
export function ExamForm({ department, open, onOpenChange }: { department: string; open: boolean; onOpenChange: (open: boolean) => void }) {
  const queryClient = useQueryClient()
  const form = useRef<HTMLFormElement>(null)
  const [errors, setErrors] = useState<ExamErrors>({})
  const create = useMutation({
    mutationFn: (payload: Record<string, unknown>) => post('/api/exams', { ...payload, department }),
    onSuccess: async () => { await invalidateFor(queryClient, 'examChanged', department); onOpenChange(false); toast.success('Sınav eklendi') },
    onError: (error) => toast.error(error.message),
  })

  function submit() {
    const data = new FormData(form.current!)
    const found = validate(data)
    setErrors(found)
    if (Object.keys(found).length) {
      form.current!.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
      return
    }
    const text = (name: string) => String(data.get(name) ?? '').trim()
    return create.mutateAsync({
      courseCode: text('courseCode'), courseName: text('courseName'), instructor: text('instructor'),
      date: text('date'), day: dayNameOf(text('date')), timeSlot: `${text('start')}-${text('end')}`, classroom: text('classroom'),
      requiredSupervisors: Number(text('requiredSupervisors')), notes: text('notes'),
    }).catch(() => undefined)
  }

  return (
    <DecisionDialog
      open={open}
      onOpenChange={(next) => { if (!next) setErrors({}); onOpenChange(next) }}
      title="Yeni sınav"
      description={`${department === 'DUIM' ? 'DUİM' : 'GMİM'} takvimine eklenir.`}
      actions={{ primary: { label: 'Sınavı kaydet', onClick: submit, pending: create.isPending } }}
    >
      <form ref={form} noValidate onSubmit={(event) => { event.preventDefault(); void submit() }} className="grid gap-4 lg:grid-cols-2">
        <Field label="Ders kodu" error={errors.courseCode}>{(p) => <input {...p} name="courseCode" autoComplete="off" className={controlClass} />}</Field>
        <Field label="Ders adı" error={errors.courseName}>{(p) => <input {...p} name="courseName" autoComplete="off" className={controlClass} />}</Field>
        <Field label="Öğretim üyesi (isteğe bağlı)">{(p) => <input {...p} name="instructor" className={controlClass} />}</Field>
        <Field label="Sınıf (isteğe bağlı)">{(p) => <input {...p} name="classroom" className={controlClass} />}</Field>
        <Field label="Tarih" error={errors.date}>{(p) => <input {...p} name="date" type="date" className={controlClass} />}</Field>
        <Field label="Gerekli gözetmen" error={errors.requiredSupervisors}>{(p) => <input {...p} name="requiredSupervisors" type="number" inputMode="numeric" min={1} max={20} defaultValue={1} className={controlClass} />}</Field>
        <Field label="Başlangıç" error={errors.start}>{(p) => <input {...p} name="start" type="time" className={controlClass} />}</Field>
        <Field label="Bitiş" error={errors.end}>{(p) => <input {...p} name="end" type="time" className={controlClass} />}</Field>
        <div className="lg:col-span-2">
          <Field label="Not (isteğe bağlı)">{(p) => <textarea {...p} name="notes" rows={3} className={cn(controlClass, 'h-auto py-2 lg:h-auto')} />}</Field>
        </div>
        {/* Enter in a field submits, as in any form. */}
        <button type="submit" hidden />
      </form>
    </DecisionDialog>
  )
}
