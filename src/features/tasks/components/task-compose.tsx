'use client'

import { useRef, useState, type ReactNode } from 'react'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import { CalendarDays, ChevronRight, Clock, Layers, SquarePen, User, X } from 'lucide-react'
import { SelectSeparator } from '@ui-sdk/react/select'
import { Switch, SwitchThumb } from '@ui-sdk/react/switch'
import { Field, FormError } from '@/components/design-system'
import { useDialogFocus } from '@/components/design-system/decision-dialog'
import { Button } from '@/components/ui/button'
import { departmentName } from '@/components/navigation/nav-config'
import { usePoints } from '@/features/points/queries/use-points'
import { OWN_POINTS, REVIEWER_POINTS, today, useTaskForm } from '@/features/tasks/components/task-form'
import { keepPropertySelectEscape, propertyBox, PropertyItem, PropertySelect } from '@/components/design-system/property-select'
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

// The title and note read as the document itself (Linear's New issue): no box. Focus still shows (WCAG 2.4.7): the ring
// gives way to a 2 px department-coloured line under the field, danger-coloured while the field has an error.
const bare = 'w-full resize-none border-0 bg-transparent p-0 placeholder:text-ink-muted field-sizing-content focus-visible:outline-none focus-visible:shadow-[0_2px_0_0_var(--dept)] aria-invalid:focus-visible:shadow-[0_2px_0_0_var(--danger)]'

function Icon({ icon: Glyph, children }: { icon: typeof User; children: ReactNode }) {
  return (
    <span className="relative inline-flex max-w-full min-w-0">
      <Glyph aria-hidden="true" strokeWidth={1.75} className="pointer-events-none absolute top-1/2 left-2 size-3.5 -translate-y-1/2 text-ink-muted" />
      {children}
    </span>
  )
}

export type TaskComposeInitial = {
  assigneeId?: string
  date?: string
}

// The new-task window (ADR-0016 madde 5, ADR-0021, Q3): the department and title on top, the task as a large title,
// a note, one row of properties with their errors under it, for managers creating for someone else two clear choices
// (wait for acceptance or record as accepted), and in the foot "Bir tane daha" and one primary button.
export function TaskCompose({ open, onOpenChange, initial }: {
  open: boolean
  onOpenChange: (open: boolean) => void
  initial?: TaskComposeInitial
}) {
  const form = useRef<HTMLFormElement>(null)
  const more = useRef(false)
  const [another, setAnother] = useState(false)
  const initialAssigneeId = initial?.assigneeId ?? null
  const initialDate = initial?.date ?? ''
  const dateDefault = initialDate || today()
  const focus = useDialogFocus({ initial: () => form.current?.querySelector<HTMLElement>('#task-description') })
  const task = useTaskForm(() => {
    if (!more.current) return onOpenChange(false)
    form.current?.reset()
    form.current?.querySelector<HTMLElement>('#task-description')?.focus()
  }, initialAssigneeId)
  const [prevSession, setPrevSession] = useState({ open, initialAssigneeId, initialDate })
  if (prevSession.open !== open || prevSession.initialAssigneeId !== initialAssigneeId || prevSession.initialDate !== initialDate) {
    setPrevSession({ open, initialAssigneeId, initialDate })
    if (open) task.reset(initialAssigneeId)
  }
  const { manager, forSelf, errors, selectedCategory } = task
  // Ranks come from the API (rank.ts); none is computed here. Asked for only while a manager has the window open.
  const points = usePoints(task.department, manager && open)
  const ranked = new Map(points.data?.people.map((person) => [person.id, person]))
  const people = [...(task.assistants.data ?? [])].sort((a, b) => (ranked.get(a.id)?.rank ?? Infinity) - (ranked.get(b.id)?.rank ?? Infinity))
  // While the request runs the window cannot be dismissed: the result must land where the person is looking.
  const change = (next: boolean) => {
    if (!next && task.pending) return
    if (!next) task.reset()
    onOpenChange(next)
  }
  // Choosing "Barem dışı" (again, too) sends focus to the points box once the list has closed and handed focus back
  // to its button; a sheet keeps the page inert until then.
  const pickedBarem = useRef(false)
  const baremOpenChange = (open: boolean, reason: string) => { if (!open) pickedBarem.current = reason === 'item-press' }
  const baremClosed = (open: boolean) => {
    if (open || !pickedBarem.current) return
    pickedBarem.current = false
    // The next frame: the box mounts after this choice renders.
    requestAnimationFrame(() => form.current?.querySelector<HTMLElement>('#task-points')?.focus())
  }
  const rowErrors = [
    errors.assistantId && { id: 'task-assistant-error', message: errors.assistantId },
    errors.category && { id: 'task-category-error', message: errors.category },
    errors.points && { id: 'task-points-error', message: errors.points },
  ].filter((error) => !!error)
  const assistantsFailed = task.assistants.isError ? 'Kişi listesi alınamadı. Pencereyi kapatıp yeniden deneyin.' : undefined

  return (
    <DialogPrimitive.Root open={open} onOpenChange={change}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay data-part="scrim" className="ds-scrim fixed inset-0 z-50 bg-scrim" />
        <DialogPrimitive.Content
          data-part="task-compose"
          data-sheet=""
          aria-describedby={undefined}
          onEscapeKeyDown={keepPropertySelectEscape}
          {...focus}
          className="ds-dialog fixed inset-x-0 bottom-(--keyboard-inset) z-50 flex max-h-[calc(100dvh-3rem-var(--keyboard-inset))] flex-col overflow-hidden rounded-t-panel bg-surface text-ink shadow-float outline-none lg:inset-x-auto lg:top-[12vh] lg:bottom-auto lg:left-1/2 lg:max-h-[calc(88dvh-3rem)] lg:w-[40rem] lg:max-w-[calc(100vw-3rem)] lg:-translate-x-1/2 lg:surface-float"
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
              <Field id="task-description" label="Görev başlığı" hideLabel error={errors.description}>
                {(control) => <textarea {...control} name="description" required minLength={3} maxLength={1000} rows={1} placeholder="Görev başlığı" className={cn(bare, 'text-focus-title')} />}
              </Field>
              <Field id="task-notes" label="Not (isteğe bağlı)" hideLabel>
                {(control) => <textarea {...control} name="notes" maxLength={1000} rows={2} placeholder="Not ekleyin" className={cn(bare, 'min-h-12 text-body any-pointer-coarse:text-base')} />}
              </Field>

              <div className="flex flex-wrap items-start gap-2 pt-1">
                {manager && (
                  <PropertySelect
                    id="task-assistant"
                    label="Araştırma görevlisi"
                    icon={User}
                    placeholder="Kişi"
                    name="assistantId"
                    value={task.assistantId}
                    onValueChange={task.setAssistantId}
                    error={errors.assistantId}
                    // Until the ranking arrives the order would jump; without one (an error) the list still works.
                    disabled={task.assistants.isPending || task.assistants.isError || points.isPending}
                    searchLabel="Kişi ara"
                    empty="Kimse bulunamadı"
                    className="w-72"
                  >
                    {people.map((person) => {
                      const standing = ranked.get(person.id)
                      return (
                        <PropertyItem
                          key={person.id}
                          value={person.id}
                          name={person.name}
                          lead={standing?.rank ?? undefined}
                          figure={standing && `${standing.totalPoints} puan`}
                          description={standing?.rank ? `${standing.rank}. sırada, ${standing.totalPoints} puan` : undefined}
                        />
                      )
                    })}
                  </PropertySelect>
                )}
                <PropertySelect
                  id="task-category"
                  label="Barem"
                  icon={Layers}
                  placeholder="Barem"
                  value={task.categoryId || null}
                  onValueChange={(value) => task.setCategoryId(value ?? '')}
                  onOpenChange={baremOpenChange}
                  onOpenChangeComplete={baremClosed}
                  error={errors.category}
                  searchLabel="Barem ara"
                  empty="Barem bulunamadı"
                  suffix={selectedCategory && <span className="text-ink-muted tabular-nums">{', '}{selectedCategory.points} puan</span>}
                  className="w-80"
                >
                  <PropertyItem value={OWN_POINTS} name="Barem dışı, puanı yaz" label="Barem dışı" />
                  {forSelf && <PropertyItem value={REVIEWER_POINTS} name="Puanı temsilci belirlesin" />}
                  <SelectSeparator className="my-1 h-px bg-hairline" />
                  {task.categories.data?.map((category) => (
                    <PropertyItem key={category.id} value={category.id} name={category.name} figure={`${category.points} puan`} description={`${category.points} puan`} />
                  ))}
                </PropertySelect>

                {task.ownPoints && (
                  <span className={cn(propertyBox, 'inline-flex items-center gap-1 px-2.5 has-aria-invalid:border-danger')}>
                    <input
                      id="task-points"
                      aria-label="Puan"
                      aria-invalid={errors.points ? true : undefined}
                      aria-describedby={errors.points ? 'task-points-error' : undefined}
                      name="points"
                      type="number"
                      inputMode="numeric"
                      min={0}
                      max={1000}
                      placeholder="—"
                      className="w-[3ch] min-w-0 appearance-none border-0 bg-transparent p-0 text-right text-meta text-ink outline-none placeholder:text-ink-muted any-pointer-coarse:text-base [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                    />
                    <span aria-hidden="true" className="text-ink-muted">puan</span>
                  </span>
                )}

                <Field id="task-date" label="Tarih" hideLabel>
                  {(control) => (
                    <Icon icon={CalendarDays}>
                      <input
                        {...control}
                        key={dateDefault}
                        name="date"
                        type="date"
                        required
                        defaultValue={dateDefault}
                        // The calendar button is hidden: a click anywhere on the box opens the picker where supported.
                        onClick={(event) => { try { event.currentTarget.showPicker() } catch { /* no picker: the box stays typeable */ } }}
                        className={cn(propertyBox, 'pr-2.5 pl-7 [&::-webkit-calendar-picker-indicator]:hidden')}
                      />
                    </Icon>
                  )}
                </Field>
                <Field id="task-hours" label="Çalışma süresi (isteğe bağlı)" hideLabel>
                  {(control) => (
                    <Icon icon={Clock}>
                      <input {...control} name="hoursWorked" autoComplete="off" maxLength={100} placeholder="Süre" className={cn(propertyBox, 'max-w-48 min-w-20 pr-2.5 pl-7 field-sizing-content placeholder:text-ink-muted')} />
                    </Icon>
                  )}
                </Field>
              </div>
              {(rowErrors.length > 0 || assistantsFailed) && (
                <div data-part="row-errors" className="-mt-1 flex flex-col">
                  {rowErrors.map((error) => <FormError key={error.id} id={error.id}>{error.message}</FormError>)}
                  {!errors.assistantId && assistantsFailed && <FormError>{assistantsFailed}</FormError>}
                </div>
              )}
              {manager && !forSelf && (
                <fieldset className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1">
                  <legend className="sr-only">Atama biçimi</legend>
                  <label className="inline-flex min-h-(--control-h) cursor-pointer items-center gap-2 text-meta text-ink lg:min-h-0">
                    <input
                      type="radio"
                      name="assignMode"
                      value="assign"
                      checked={task.assignMode === 'assign'}
                      onChange={() => task.setAssignMode('assign')}
                      className="size-4 accent-dept"
                    />
                    <span>Kişinin yanıtını bekle</span>
                  </label>
                  <label className="inline-flex min-h-(--control-h) cursor-pointer items-center gap-2 text-meta text-ink lg:min-h-0">
                    <input
                      type="radio"
                      name="assignMode"
                      value="accepted"
                      checked={task.assignMode === 'accepted'}
                      onChange={() => task.setAssignMode('accepted')}
                      className="size-4 accent-dept"
                    />
                    <span>Kişi kabul etti, puanı ekle</span>
                  </label>
                </fieldset>
              )}
              {errors.form && <FormError>{errors.form}</FormError>}
            </div>

            <div className="flex shrink-0 flex-wrap items-center justify-end gap-x-3 gap-y-2 border-t border-hairline pt-3 pr-(--edge-right) pb-[calc(1rem+var(--sheet-safe))] pl-(--edge-left) lg:px-4 lg:pb-3">
              <label className="inline-flex min-h-(--control-h) cursor-pointer items-center gap-2 text-meta whitespace-nowrap">
                Bir tane daha
                <Switch
                  checked={another}
                  onCheckedChange={(checked: boolean) => { setAnother(checked); more.current = checked }}
                  className="relative inline-flex h-5 w-8 shrink-0 items-center rounded-full bg-control-border transition-colors duration-(--dur-micro) data-checked:bg-dept"
                >
                  <SwitchThumb className="size-4 translate-x-0.5 rounded-full bg-surface shadow-sm transition-transform duration-(--dur-micro) data-checked:translate-x-3.5 motion-reduce:transition-none" />
                </Switch>
              </label>
              <Button type="submit" disabled={task.pending || (manager && (task.assistants.isPending || task.assistants.isError))} aria-busy={task.pending || undefined}>
                {task.pending ? 'Gönderiliyor' : forSelf ? 'Onaya gönder' : 'Görev oluştur'}
              </Button>
            </div>
          </form>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}
