'use client'

import { useRef, useState, type ReactNode } from 'react'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import { CalendarDays, ChevronRight, Clock, Layers, SquarePen, User, Workflow, X } from 'lucide-react'
import { Switch, SwitchThumb } from '@ui-sdk/react/switch'
import { Field, FormError } from '@/components/design-system'
import { useDialogFocus } from '@/components/design-system/decision-dialog'
import { Button } from '@/components/ui/button'
import { departmentName } from '@/components/navigation/nav-config'
import { today, useTaskForm } from '@/features/tasks/components/task-form'
import { cn } from '@/lib/utils'

// The sidebar's pencil (ADR-0016 madde 5): opens the new-task window. Contract for the shell: no props, icon-only,
// named "Yeni görev".
export function NewTaskButton() {
  const [open, setOpen] = useState(false)
  // The window (and the lists it loads) mounts on the first open, not with every page the sidebar is on.
  const [opened, setOpened] = useState(false)
  return (
    <>
      <button
        type="button"
        aria-label="Yeni görev"
        onClick={() => { setOpened(true); setOpen(true) }}
        className="pressable flex size-11 shrink-0 items-center justify-center rounded-control text-ink-muted hover:bg-surface-hover hover:text-ink lg:not-any-pointer-coarse:size-8"
      >
        <SquarePen aria-hidden="true" strokeWidth={1.75} className="size-5 lg:size-[18px]" />
      </button>
      {opened && <TaskCompose open={open} onOpenChange={setOpen} />}
    </>
  )
}

const property = 'h-(--control-h) max-w-full min-w-0 rounded-control border border-hairline bg-surface text-meta text-ink hover:bg-surface-hover any-pointer-coarse:text-base disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-danger'
const select = cn(property, 'appearance-none truncate pr-2.5 pl-7 field-sizing-content')
// The title and note read as the document itself (Linear's New issue): no box. Focus still shows (WCAG 2.4.7): the ring
// gives way to a 2 px department-coloured line under the field.
const bare = 'w-full resize-none border-0 bg-transparent p-0 placeholder:text-ink-muted field-sizing-content focus-visible:outline-none focus-visible:shadow-[0_2px_0_0_var(--dept)]'

function Icon({ icon: Glyph, children }: { icon: typeof User; children: ReactNode }) {
  return (
    <span className="relative inline-flex max-w-full min-w-0">
      <Glyph aria-hidden="true" strokeWidth={1.75} className="pointer-events-none absolute top-1/2 left-2 size-3.5 -translate-y-1/2 text-ink-muted" />
      {children}
    </span>
  )
}

// The new-task window (ADR-0016 madde 5, Linear's "New issue"): the department and the action on top, the task as a
// large title, a note, one row of properties, and in the foot "Bir tane daha" and the one primary button. A bottom
// sheet on the phone, a 40 rem floating window from 1024 px. What is sent and checked is `useTaskForm`'s.
export function TaskCompose({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const form = useRef<HTMLFormElement>(null)
  const more = useRef(false)
  const [another, setAnother] = useState(false)
  const focus = useDialogFocus({ initial: () => form.current?.querySelector<HTMLElement>('#task-description') })
  const task = useTaskForm(() => {
    if (!more.current) return onOpenChange(false)
    form.current?.reset()
    form.current?.querySelector<HTMLElement>('#task-description')?.focus()
  })
  const { manager, kind, errors, deferPoints, selectedCategory } = task
  // While the request runs the window cannot be dismissed: the result must land where the person is looking.
  const change = (next: boolean) => {
    if (!next && task.pending) return
    if (!next) task.reset()
    onOpenChange(next)
  }
  const kindHint = kind === 'assign' ? 'Yapılacak iş; kişi kabul edince puan eklenir.' : 'Yapılmış iş; onaylanınca puan eklenir.'
  const pointsHint = deferPoints ? 'Puanı onaylayan temsilci belirleyecek.' : selectedCategory ? 'Kategorinin puanı uygulanır.' : 'Kategori yoksa puanı yazın.'

  return (
    <DialogPrimitive.Root open={open} onOpenChange={change}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay data-part="scrim" className="ds-scrim fixed inset-0 z-50 bg-scrim" />
        <DialogPrimitive.Content
          data-part="task-compose"
          data-sheet=""
          aria-describedby={undefined}
          {...focus}
          className="ds-dialog fixed inset-x-0 bottom-(--keyboard-inset) z-50 flex max-h-[calc(100dvh-3rem-var(--keyboard-inset))] flex-col overflow-hidden rounded-t-panel bg-surface text-ink shadow-float outline-none lg:inset-x-auto lg:top-1/2 lg:bottom-auto lg:left-1/2 lg:max-h-[calc(100dvh-3rem)] lg:w-[40rem] lg:max-w-[calc(100vw-3rem)] lg:-translate-x-1/2 lg:-translate-y-1/2 lg:surface-float"
        >
          <div className="flex shrink-0 items-center gap-1.5 pt-3 pr-[calc(var(--edge-right)-0.75rem)] pl-(--edge-left) lg:pt-3 lg:pr-2 lg:pl-4">
            <span data-part="compose-department" className="rounded-control border border-hairline px-1.5 text-label">{departmentName(task.department)}</span>
            <ChevronRight aria-hidden="true" className="size-3.5 text-ink-muted" />
            <DialogPrimitive.Title className="min-w-0 flex-1 truncate text-meta text-ink">{manager ? 'Yeni görev' : 'Görev bildir'}</DialogPrimitive.Title>
            <DialogPrimitive.Close asChild>
              <Button type="button" variant="ghost" size="icon" aria-label="Kapat" className="text-ink-muted">
                <X aria-hidden="true" />
              </Button>
            </DialogPrimitive.Close>
          </div>

          <form ref={form} noValidate onSubmit={(event) => { event.preventDefault(); task.submit(event.currentTarget) }} className="flex min-h-0 flex-1 flex-col">
            <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain pt-2 pr-(--edge-right) pb-4 pl-(--edge-left) lg:px-4">
              <Field id="task-description" label="Görev açıklaması" hideLabel error={errors.description}>
                {(control) => <textarea {...control} name="description" required minLength={3} maxLength={1000} rows={1} placeholder="Görev başlığı" className={cn(bare, 'text-focus-title')} />}
              </Field>
              <Field id="task-notes" label="Not (isteğe bağlı)" hideLabel>
                {(control) => <textarea {...control} name="notes" maxLength={1000} rows={2} placeholder="Not ekleyin" className={cn(bare, 'min-h-12 text-body any-pointer-coarse:text-base')} />}
              </Field>

              <div className="flex flex-wrap items-start gap-2 pt-1">
                {manager && (
                  <Field id="task-kind" label="İşlem türü" hideLabel>
                    {(control) => (
                      <Icon icon={Workflow}>
                        <select {...control} name="kind" value={kind} onChange={(event) => task.setKind(event.target.value as 'assign' | 'report')} className={select}>
                          <option value="assign">Görev ata</option>
                          <option value="report">Kayıt bildir</option>
                        </select>
                      </Icon>
                    )}
                  </Field>
                )}
                {manager && (
                  <Field id="task-assistant" label="Araştırma görevlisi" hideLabel error={errors.assistantId ?? (task.assistants.isError ? 'Kişi listesi alınamadı. Pencereyi kapatıp yeniden deneyin.' : undefined)}>
                    {(control) => (
                      <Icon icon={User}>
                        <select {...control} name="assistantId" required disabled={task.assistants.isPending || task.assistants.isError} className={select}>
                          <option value="">Kişi</option>
                          {task.assistants.data?.map((assistant) => <option key={assistant.id} value={assistant.id}>{assistant.name}</option>)}
                        </select>
                      </Icon>
                    )}
                  </Field>
                )}
                <Field id="task-category" label="Puan kategorisi" hideLabel>
                  {(control) => (
                    <Icon icon={Layers}>
                      <select {...control} value={deferPoints ? '' : task.categoryId} onChange={(event) => task.setCategoryId(event.target.value)} disabled={deferPoints || task.categories.isPending || task.categories.isError} className={select}>
                        <option value="">Kategori yok</option>
                        {task.categories.data?.map((category) => <option key={category.id} value={category.id}>{category.name} ({category.points} puan)</option>)}
                      </select>
                    </Icon>
                  )}
                </Field>
                <Field id="task-date" label="Tarih" hideLabel>
                  {(control) => (
                    <Icon icon={CalendarDays}>
                      <input {...control} name="date" type="date" required defaultValue={today()} className={cn(property, 'pr-2 pl-7')} />
                    </Icon>
                  )}
                </Field>
                <Field id="task-hours" label="Çalışma süresi (isteğe bağlı)" hideLabel>
                  {(control) => (
                    <Icon icon={Clock}>
                      <input {...control} name="hoursWorked" autoComplete="off" maxLength={100} placeholder="Süre, ör. 3 saat" className={cn(property, 'w-36 pr-2.5 pl-7 placeholder:text-ink-muted')} />
                    </Icon>
                  )}
                </Field>
                <Field id="task-points" label="Puan" hideLabel>
                  {(control) => (
                    <span className={cn(property, 'inline-flex items-center gap-1 px-2.5 has-disabled:opacity-50 has-aria-invalid:border-danger')}>
                      <input
                        {...control}
                        key={deferPoints ? 'deferred' : selectedCategory?.id ?? 'own'}
                        aria-describedby={[control['aria-describedby'], 'task-points-hint'].filter(Boolean).join(' ')}
                        name="points"
                        type="number"
                        inputMode="numeric"
                        min={0}
                        max={1000}
                        defaultValue={deferPoints ? undefined : selectedCategory?.points ?? 0}
                        disabled={deferPoints || Boolean(selectedCategory)}
                        className="w-[4ch] min-w-0 border-0 bg-transparent p-0 text-right text-meta text-ink any-pointer-coarse:text-base disabled:cursor-not-allowed"
                      />
                      <span aria-hidden="true">puan</span>
                    </span>
                  )}
                </Field>
                {kind === 'report' && (
                  <label className={cn(property, 'inline-flex cursor-pointer items-center gap-2 px-2.5 has-checked:border-dept')}>
                    <input type="checkbox" checked={task.reviewerSetsPoints} onChange={(event) => task.setReviewerSetsPoints(event.target.checked)} />
                    Puanı temsilci belirlesin
                  </label>
                )}
              </div>
              <p id="task-points-hint" className="text-meta">{manager ? `${kindHint} ` : ''}{pointsHint}</p>
              {errors.form && <FormError>{errors.form}</FormError>}
            </div>

            <div className="flex shrink-0 items-center justify-end gap-3 border-t border-hairline pt-3 pr-(--edge-right) pb-[calc(1rem+var(--sheet-safe))] pl-(--edge-left) lg:px-4 lg:pb-3">
              <label className="inline-flex min-h-(--control-h) cursor-pointer items-center gap-2 text-meta">
                Bir tane daha
                <Switch
                  checked={another}
                  onCheckedChange={(checked: boolean) => { setAnother(checked); more.current = checked }}
                  className="relative inline-flex h-5 w-8 shrink-0 items-center rounded-full bg-hairline-strong transition-colors duration-(--dur-micro) data-checked:bg-dept"
                >
                  <SwitchThumb className="size-4 translate-x-0.5 rounded-full bg-surface shadow-sm transition-transform duration-(--dur-micro) data-checked:translate-x-3.5" />
                </Switch>
              </label>
              <Button type="submit" disabled={task.pending || (manager && (task.assistants.isPending || task.assistants.isError))} aria-busy={task.pending || undefined}>
                {task.pending ? 'Gönderiliyor' : manager && kind === 'assign' ? 'Oluştur' : 'Onaya gönder'}
              </Button>
            </div>
          </form>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}
