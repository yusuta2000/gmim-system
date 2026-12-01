'use client'

import { useRef, useState, type FormEvent } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { DecisionDialog, notify } from '@/components/design-system'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { usePortalContext } from '@/components/app-shell/portal-context'
import { useTaskReferenceData } from '@/features/tasks/queries/use-task-reference-data'
import { invalidateFor } from '@/lib/query-invalidation'
import { apiFetch } from '@/lib/api-client'
import { cn } from '@/lib/utils'

// Istanbul's calendar day, so a task reported after midnight is not dated yesterday.
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(new Date())

const label = 'text-meta font-medium text-ink'
const help = 'text-meta text-ink-muted'
const select = 'h-(--control-h) w-full min-w-0 rounded-control border border-control-border bg-surface px-3 text-body text-ink any-pointer-coarse:text-base'
const choice = 'flex cursor-pointer items-start gap-3 rounded-control border border-control-border px-3 py-2.5 text-body has-[:checked]:border-dept'

// Creating a task, in the small-decision dialog (sheet on the phone). Three ways in, as before: a manager assigns work
// (points when the person accepts), anyone reports done work (points when approved), and a report can leave the points
// to the reviewer. One column; each field's error sits under it (spec §4.0).
export function TaskFormDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { user, department } = usePortalContext()
  const manager = user.role !== 'user'
  const queryClient = useQueryClient()
  const { assistants, categories } = useTaskReferenceData(department, manager)
  const form = useRef<HTMLFormElement>(null)
  const [errors, setErrors] = useState<{ assistantId?: string; description?: string; form?: string }>({})
  const [categoryId, setCategoryId] = useState('')
  const [kind, setKind] = useState<'assign' | 'report'>(manager ? 'assign' : 'report')
  const [reviewerSetsPoints, setReviewerSetsPoints] = useState(false)
  const deferPoints = kind === 'report' && reviewerSetsPoints
  const selectedCategory = deferPoints ? undefined : categories.data?.find((category) => category.id === categoryId)

  const reset = () => { setErrors({}); setCategoryId(''); setKind(manager ? 'assign' : 'report'); setReviewerSetsPoints(false) }
  const createTask = useMutation({
    mutationFn: (payload: Record<string, unknown>) => apiFetch('/api/tasks', { method: 'POST', json: payload }),
    onSuccess: async (_data, payload) => {
      await invalidateFor(queryClient, 'taskCreated', department)
      notify(payload.kind === 'assign' ? 'Görev atandı.' : 'Kayıt onaya gönderildi.')
      reset()
      onOpenChange(false)
    },
    onError: (error) => setErrors({ form: error instanceof Error ? error.message : 'Görev kaydedilemedi.' }),
  })

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const description = String(data.get('description') || '').trim()
    const assistantId = manager ? String(data.get('assistantId') || '') : user.id
    const found: typeof errors = {}
    if (manager && !assistantId) found.assistantId = 'Bir kişi seçin.'
    if (description.length < 3) found.description = 'Görev açıklaması en az 3 karakter olmalı.'
    setErrors(found)
    if (found.assistantId || found.description) {
      // The first field with an error takes focus, so its message is read out (Modern Web Guidance: forms).
      event.currentTarget.querySelector<HTMLElement>(found.assistantId ? '#task-assistant' : '#task-description')?.focus()
      return
    }
    createTask.mutate({
      description,
      date: data.get('date'),
      assistantId,
      categoryId: selectedCategory?.id || null,
      points: deferPoints ? 0 : selectedCategory ? selectedCategory.points : Number(data.get('points') || 0),
      hoursWorked: String(data.get('hoursWorked') || '').trim() || null,
      notes: String(data.get('notes') || '').trim() || null,
      kind,
    })
  }

  const fieldError = (id: string, message?: string) => (message ? <p id={`${id}-error`} role="alert" className="text-meta text-status-rejected-ink">{message}</p> : null)
  const describedBy = (...ids: Array<string | false | undefined>) => ids.filter(Boolean).join(' ') || undefined

  return (
    <DecisionDialog
      open={open}
      onOpenChange={(next) => { if (!next) reset(); onOpenChange(next) }}
      title={manager ? 'Yeni görev oluştur' : 'Yeni görev bildir'}
      description={manager ? 'Bir araştırma görevlisine görev atayın ya da onun adına yapılmış işi bildirin.' : 'Yaptığınız işi temsilci onayına gönderin.'}
      actions={{
        primary: {
          label: manager && kind === 'assign' ? 'Görevi ata' : 'Onaya gönder',
          onClick: () => form.current?.requestSubmit(),
          pending: createTask.isPending,
          disabled: manager && (assistants.isPending || assistants.isError),
        },
      }}
    >
      <form ref={form} className="flex min-w-0 flex-col gap-4" onSubmit={handleSubmit} noValidate>
        {manager && (
          <fieldset className="flex flex-col gap-2">
            <legend className={cn(label, 'mb-2')}>İşlem türü</legend>
            <label className={choice}><input type="radio" name="kind" value="assign" checked={kind === 'assign'} onChange={() => setKind('assign')} className="mt-1" /><span>Görev ata<span className={cn(help, 'block')}>Yapılacak iş; kişi kabul edince puan eklenir.</span></span></label>
            <label className={choice}><input type="radio" name="kind" value="report" checked={kind === 'report'} onChange={() => setKind('report')} className="mt-1" /><span>Kayıt bildir<span className={cn(help, 'block')}>Yapılmış iş; onaylanınca puan eklenir.</span></span></label>
          </fieldset>
        )}

        {manager && (
          <div className="flex flex-col gap-2">
            <label htmlFor="task-assistant" className={label}>Araştırma görevlisi</label>
            <select id="task-assistant" name="assistantId" required disabled={assistants.isPending || assistants.isError} className={select} aria-invalid={errors.assistantId ? true : undefined} aria-describedby={describedBy(errors.assistantId && 'task-assistant-error')}>
              <option value="">Kişi seçin</option>
              {assistants.data?.map((assistant) => <option key={assistant.id} value={assistant.id}>{assistant.name}</option>)}
            </select>
            {fieldError('task-assistant', errors.assistantId ?? (assistants.isError ? 'Kişi listesi alınamadı. Pencereyi kapatıp yeniden deneyin.' : undefined))}
          </div>
        )}

        <div className="flex flex-col gap-2">
          <label htmlFor="task-description" className={label}>Görev açıklaması</label>
          <Textarea id="task-description" name="description" required minLength={3} maxLength={1000} rows={3} placeholder="Yapılan işi açık ve kısa yazın" aria-invalid={errors.description ? true : undefined} aria-describedby={describedBy(errors.description && 'task-description-error')} />
          {fieldError('task-description', errors.description)}
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="task-date" className={label}>Tarih</label>
          <Input id="task-date" name="date" type="date" required defaultValue={today()} />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="task-hours" className={label}>Çalışma süresi (isteğe bağlı)</label>
          <Input id="task-hours" name="hoursWorked" autoComplete="off" maxLength={100} placeholder="Örneğin: 3 saat" />
        </div>

        {kind === 'report' && (
          <label className={choice}>
            <input type="checkbox" checked={reviewerSetsPoints} onChange={(event) => setReviewerSetsPoints(event.target.checked)} className="mt-1" />
            <span>Puanı temsilci belirlesin<span className={cn(help, 'block')}>Barem dışı işler için; temsilci onaylarken puanı girer.</span></span>
          </label>
        )}

        <div className="flex flex-col gap-2">
          <label htmlFor="task-category" className={label}>Puan kategorisi</label>
          <select id="task-category" value={deferPoints ? '' : categoryId} onChange={(event) => setCategoryId(event.target.value)} disabled={deferPoints || categories.isPending || categories.isError} className={select}>
            <option value="">Kategori yok</option>
            {categories.data?.map((category) => <option key={category.id} value={category.id}>{category.name} ({category.points} puan)</option>)}
          </select>
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="task-points" className={label}>Puan</label>
          <Input id="task-points" name="points" type="number" inputMode="numeric" min={0} max={1000} defaultValue={0} disabled={deferPoints || Boolean(selectedCategory)} aria-describedby="task-points-help" />
          <p id="task-points-help" className={help}>{deferPoints ? 'Puanı onaylayan temsilci belirleyecek.' : selectedCategory ? 'Kategorinin puanı uygulanır.' : 'Kategori yoksa puanı yazın.'}</p>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="task-notes" className={label}>Not (isteğe bağlı)</label>
          <Textarea id="task-notes" name="notes" maxLength={1000} rows={2} />
        </div>
        {errors.form && <p role="alert" className="text-meta text-status-rejected-ink">{errors.form}</p>}
      </form>
    </DecisionDialog>
  )
}
