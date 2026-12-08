'use client'

import { useId, useRef, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ChevronDown } from 'lucide-react'
import { toast } from 'sonner'
import { DecisionDialog, Field, fieldControl, fieldTextarea } from '@/components/design-system'
import { keepPropertySelectEscape, PropertyItem, PropertySelect } from '@/components/design-system/property-select'
import { usePortalContext } from '@/components/app-shell/portal-context'
import { isConflict, refreshExam } from '@/features/calendar/components/exam-refresh'
import { findCourseByCode, GMIM_COURSES, matchesCourseText } from '@/features/calendar/courses'
import type { CalendarExam, ExamUpdateResult } from '@/features/calendar/types'
import { apiFetch } from '@/lib/api-client'
import { invalidateFor } from '@/lib/query-invalidation'
import { cn } from '@/lib/utils'

const DAY_NAMES = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi']
// The weekday an exam is stored with, from its date ('YYYY-MM-DD' is a calendar day, read in UTC so it never shifts).
export const dayNameOf = (date: string) => DAY_NAMES[new Date(`${date}T00:00:00Z`).getUTCDay()]

export const post = <T,>(url: string, body: unknown) => apiFetch<T>(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })

type ExamErrors = Partial<Record<'courseCode' | 'courseName' | 'date' | 'start' | 'end' | 'requiredSupervisors', string>>

function validate(data: FormData, minRequired = 1): ExamErrors {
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
  else if (required < minRequired) errors.requiredSupervisors = `En az ${minRequired} olmalı; önce gözetmen çıkarın.`
  return errors
}

// 'HH:MM' for both ends of a stored slot ("9:30-11:30" reads as 09:30 and 11:30), so a time input can show it.
function slotParts(timeSlot: string): [string, string] {
  const match = timeSlot.match(/(\d{1,2}):(\d{2})\s*[-–]\s*(\d{1,2}):(\d{2})/)
  if (!match) return ['', '']
  return [`${match[1].padStart(2, '0')}:${match[2]}`, `${match[3].padStart(2, '0')}:${match[4]}`]
}

// What the form says now against the exam as loaded: only the fields that differ go to PATCH (spec 3.1).
function changedFields(data: FormData, exam: CalendarExam) {
  const text = (name: string) => String(data.get(name) ?? '').trim()
  const [start, end] = slotParts(exam.timeSlot)
  const pairs: [string, unknown, unknown][] = [
    ['courseCode', text('courseCode'), exam.courseCode],
    ['courseName', text('courseName'), exam.courseName],
    ['instructor', text('instructor'), exam.instructor],
    ['date', text('date'), exam.date.slice(0, 10)],
    ['timeSlot', `${text('start')}-${text('end')}`, `${start}-${end}`],
    ['classroom', text('classroom') || null, exam.classroom || null],
    ['requiredSupervisors', Number(text('requiredSupervisors')), exam.requiredSupervisors],
    ['notes', text('notes') || null, exam.notes || null],
  ]
  return Object.fromEntries(pairs.filter(([, next, was]) => next !== was).map(([name, next]) => [name, next]))
}

export type ExamFormInitial = {
  date?: string
  startTime?: string
  endTime?: string
}

// "Sınav ekle" and "Sınavı düzenle" (canvas: a dialog on desktop, a bottom sheet on the phone). Date and times are native
// pickers; the weekday is read from the date, so it can never disagree with it. With `exam` the same form edits it.
export function ExamForm({ department, open, onOpenChange, exam, initial, onSaved }: {
  department: string
  open: boolean
  onOpenChange: (open: boolean) => void
  exam?: CalendarExam
  initial?: ExamFormInitial
  onSaved?: (result: ExamUpdateResult) => void
}) {
  const queryClient = useQueryClient()
  const portal = usePortalContext()
  const courseSelectId = useId()
  const form = useRef<HTMLFormElement>(null)
  const submitting = useRef(false)
  const [errors, setErrors] = useState<ExamErrors>({})
  const [notifyNote, setNotifyNote] = useState('')
  const [courseCode, setCourseCode] = useState(exam?.courseCode ?? '')
  const [courseName, setCourseName] = useState(exam?.courseName ?? '')
  const supervisorCount = exam?.supervisors.length ?? 0
  const [examStart, examEnd] = exam ? slotParts(exam.timeSlot) : ['', '']
  const defaultDate = exam ? exam.date.slice(0, 10) : (initial?.date ?? '')
  const start = exam ? examStart : (initial?.startTime ?? '')
  const end = exam ? examEnd : (initial?.endTime ?? '')
  const sessionKey = `${exam?.id ?? 'new'}:${defaultDate}:${start}:${end}`
  const [prevSession, setPrevSession] = useState({ open, sessionKey })
  if (prevSession.open !== open || prevSession.sessionKey !== sessionKey) {
    setPrevSession({ open, sessionKey })
    if (open) {
      setErrors({})
      setNotifyNote('')
      setCourseCode(exam?.courseCode ?? '')
      setCourseName(exam?.courseName ?? '')
    }
  }
  const selectedCourse = GMIM_COURSES.find((course) => course.code === courseCode && course.name === courseName)?.code ?? null

  function selectCourse(code: string | null) {
    const course = code ? findCourseByCode(code) : undefined
    if (!course) return
    setCourseCode(course.code)
    setCourseName(course.name)
    setErrors((prev) => ({ ...prev, courseCode: undefined, courseName: undefined }))
  }
  const create = useMutation({
    mutationFn: (payload: Record<string, unknown>) => post('/api/exams', { ...payload, department }),
    onSuccess: async () => { await invalidateFor(queryClient, 'examChanged', department); onOpenChange(false); toast.success('Sınav eklendi') },
    onError: (error) => toast.error(error.message),
  })
  const update = useMutation({
    mutationFn: (patch: Record<string, unknown>) => apiFetch<ExamUpdateResult>(`/api/exams/${encodeURIComponent(exam!.id)}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...patch, expectedUpdatedAt: exam!.updatedAt }),
    }),
    onSuccess: async (result) => {
      await refreshExam(queryClient, 'examChanged', department, portal.department, exam!.id)
      onOpenChange(false)
      const told = result.notified > 0 ? `Sınav güncellendi, ${result.notified} gözetmene haber verildi.` : 'Sınav güncellendi.'
      if (result.sameDay.length) toast.success(told, { description: `Aynı gün başka sınavı olan: ${result.sameDay.join(', ')}` })
      else toast.success(told)
      onSaved?.(result)
    },
    onError: async (error) => {
      toast.error(error.message)
      if (!isConflict(error)) return
      onOpenChange(false)
      await refreshExam(queryClient, 'examChanged', department, portal.department, exam!.id)
    },
  })
  const isPending = create.isPending || update.isPending

  // A changed date, time or room tells the supervisors; the form says how many before it is saved.
  function updateNote() {
    if (!exam || !supervisorCount) return
    const changed = changedFields(new FormData(form.current!), exam)
    setNotifyNote(['date', 'timeSlot', 'classroom'].some((name) => name in changed) ? `${supervisorCount} gözetmene haber verilecek.` : '')
  }

  function submit() {
    if (submitting.current || isPending) return

    const data = new FormData(form.current!)
    const found = validate(data, Math.max(1, supervisorCount))
    setErrors(found)
    if (Object.keys(found).length) {
      const [firstInvalid] = Object.keys(found)
      form.current!.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus()
      return
    }
    const patch = exam ? changedFields(data, exam) : null
    if (patch && !Object.keys(patch).length) { onOpenChange(false); return }

    const text = (name: string) => String(data.get(name) ?? '').trim()
    submitting.current = true
    const request = patch ? update.mutateAsync(patch) : create.mutateAsync({
      courseCode: text('courseCode'), courseName: text('courseName'), instructor: text('instructor'),
      date: text('date'), day: dayNameOf(text('date')), timeSlot: `${text('start')}-${text('end')}`, classroom: text('classroom'),
      requiredSupervisors: Number(text('requiredSupervisors')), notes: text('notes'),
    })
    return request.catch(() => undefined).finally(() => { submitting.current = false })
  }

  return (
    <DecisionDialog
      open={open}
      onOpenChange={(next) => { if (!next) { setErrors({}); setNotifyNote('') } onOpenChange(next) }}
      onEscapeKeyDown={keepPropertySelectEscape}
      title={exam ? 'Sınavı düzenle' : 'Yeni sınav'}
      description={exam ? `${exam.courseCode} ${exam.courseName}` : `${department === 'DUIM' ? 'DUİM' : 'GMİM'} takvimine eklenir.`}
      actions={{ primary: { label: exam ? 'Değişiklikleri kaydet' : 'Sınavı kaydet', onClick: submit, pending: isPending } }}
    >
      <form key={sessionKey} ref={form} noValidate onChange={updateNote} onSubmit={(event) => { event.preventDefault(); void submit() }} className="grid gap-4 lg:grid-cols-2">
        {/* The course list is GMİM's plan (courses.ts); DUİM types the course by hand. */}
        {department === 'GMIM' && (
          <div className="flex min-w-0 flex-col gap-1.5 lg:col-span-2">
            <label htmlFor={courseSelectId} className="text-label">Ders</label>
            <PropertySelect
              id={courseSelectId}
              label="Ders"
              placeholder="Ders seçin"
              value={selectedCourse}
              onValueChange={selectCourse}
              searchLabel="Ders ara"
              empty="Listede yok, elle yazın"
              filter={(item, query) => matchesCourseText(item.label, query)}
              className="w-(--anchor-width)"
              triggerClassName={cn(fieldControl, 'flex items-center justify-between gap-2 text-left')}
              suffix={<ChevronDown aria-hidden="true" className="size-4 shrink-0 text-ink-muted" />}
            >
              {GMIM_COURSES.map((course) => (
                <PropertyItem
                  key={course.code}
                  value={course.code}
                  lead={course.code}
                  name={course.name}
                  label={`${course.code} — ${course.name}`}
                />
              ))}
            </PropertySelect>
          </div>
        )}
        <Field label="Ders kodu" error={errors.courseCode}>{(p) => <input {...p} name="courseCode" autoComplete="off" autoCapitalize="characters" value={courseCode} onChange={(e) => setCourseCode(e.target.value)} className={fieldControl} />}</Field>
        <Field label="Ders adı" error={errors.courseName}>{(p) => <input {...p} name="courseName" autoComplete="off" value={courseName} onChange={(e) => setCourseName(e.target.value)} className={fieldControl} />}</Field>
        <Field label="Öğretim üyesi (isteğe bağlı)">{(p) => <input {...p} name="instructor" defaultValue={exam?.instructor} className={fieldControl} />}</Field>
        <Field label="Sınıf (isteğe bağlı)">{(p) => <input {...p} name="classroom" defaultValue={exam?.classroom ?? ''} className={fieldControl} />}</Field>
        <Field label="Tarih" error={errors.date}>{(p) => <input {...p} name="date" type="date" defaultValue={defaultDate} className={fieldControl} />}</Field>
        <Field label="Gerekli gözetmen" hint={supervisorCount ? `Şu an ${supervisorCount} gözetmen var; bunun altına inilemez.` : undefined} error={errors.requiredSupervisors}>
          {(p) => <input {...p} name="requiredSupervisors" type="number" inputMode="numeric" min={Math.max(1, supervisorCount)} max={20} defaultValue={exam?.requiredSupervisors ?? 1} className={fieldControl} />}
        </Field>
        <Field label="Başlangıç" error={errors.start}>{(p) => <input {...p} name="start" type="time" defaultValue={start} className={fieldControl} />}</Field>
        <Field label="Bitiş" error={errors.end}>{(p) => <input {...p} name="end" type="time" defaultValue={end} className={fieldControl} />}</Field>
        <Field label="Not (isteğe bağlı)" className="lg:col-span-2">{(p) => <textarea {...p} name="notes" rows={3} defaultValue={exam?.notes ?? ''} className={fieldTextarea} />}</Field>
        {exam && <div role="status" className="text-meta empty:hidden lg:col-span-2">{notifyNote}</div>}
        {/* Enter in a field submits, as in any form. */}
        <button type="submit" hidden />
      </form>
    </DecisionDialog>
  )
}
