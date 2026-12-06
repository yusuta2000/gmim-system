'use client'

import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Check } from 'lucide-react'
import { ActionBar, BackLink, DecisionDialog, EmptyLine, ErrorBlock, FormError, ListSkeleton, PageHeader, QueueLayout, RecordContainer, RecordSkeleton, Row, SectionLabel, notify, useQueueSplit } from '@/components/design-system'
import { Button } from '@/components/ui/button'
import { usePortalContext } from '@/components/app-shell/portal-context'
import { openRecordOf, parsePeek, peekHref } from '@/components/entity/peek-address'
import { useEntityRecord } from '@/components/entity/entity-records'
import { ScreenReturn } from '@/components/entity/record-navigation'
import { hasQueueRecord, queueRecordHref, queueRecordOf, recordTasksOf } from '@/components/entity/queue-address'
import { isPrimaryLink, useApprovalDraft, useRecordLinks, useRecordNavigationSession, useRecordSourceLabel } from '@/components/entity/record-navigation-context'
import { usePendingDuties, usePendingTasks, type PendingTask } from '@/features/approvals/queries/approval-queries'
import { NoticePeriodTasks, noticeTasksQuery } from '@/features/approvals/components/notice-period-tasks'
import { approveNote, fetchTaskRecord, RejectReasonField, TaskRecordBody, type TaskRecordDto } from '@/features/tasks/components/task-record'
import { taskKeys } from '@/features/tasks/queries/task-keys'
import { usePeriodTasks } from '@/features/tasks/queries/use-tasks'
import { reviewTaskDecision, taskDecisionNotice } from '@/features/tasks/task-decision'
import { reviewerSetsPoints } from '@/features/tasks/task-review'
import { ApiError, apiFetch } from '@/lib/api-client'
import { formatDay, formatPoints, nameWithGenitive } from '@/lib/format'
import { FRESH } from '@/lib/query-freshness'
import { invalidateFor } from '@/lib/query-invalidation'
import { cn } from '@/lib/utils'

// The server decides at most this many in one request (one transaction).
const BATCH_LIMIT = 25
// A decided row fades and folds in place this long (globals.css .ds-row) before the list drops it; with reduced motion
// it only fades, for 150 ms.
const ROW_EXIT_MS = 220
const ROW_FADE_MS = 150

const changeLabel: Record<string, string> = { add: 'Ekleme', delete: 'Silme' }

// Onaylar (canvas M 03, M 11): pick the rows, then one decision for all of them in the bar at the foot. The points are
// the row's own value, editable in place. Success is said only after the server wrote every one (invariant 11); no
// "Geri al" (decision 11). A reject always says why (K25).
// On a wide window with a mouse it is a queue (ADR-0024): the list on the left, the selected notification's record on
// the right with today's single decision. The selection is `?kayit=task:<id>`, replaced, never pushed.
// Narrower or by touch the list and the record are pages of their own: a row opens the record as a step in history
// (pushed), and "‹ Onaylar" or the browser's Back returns to the list (E1 bilet 09).
export function ApprovalsScreen() {
  const { department, user } = usePortalContext()
  const queryClient = useQueryClient()
  const pathname = usePathname()
  const search = useSearchParams().toString()
  const router = useRouter()
  const navigation = useRecordNavigationSession()
  const split = useQueueSplit()
  const tasks = usePendingTasks(department)
  const duties = usePendingDuties(department)
  const { draft: { selected, points: pointDrafts }, setDraft, clearDraft } = useApprovalDraft()
  const recordLink = useRecordLinks()
  // Which decision the reason dialog is for: the chosen rows (the bar at the foot) or the open record (the queue's bar).
  const [rejecting, setRejecting] = useState<false | 'bulk' | 'single'>(false)
  const [reason, setReason] = useState('')
  // Each decision the server confirmed, with the list version on screen then. Its rows stay out of that version until a
  // newer list lands (a slow refresh); the newer list is the server's word.
  const [decided, setDecided] = useState<{ ids: string[]; seen: number }[]>([])
  const root = useRef<HTMLDivElement>(null)
  // The list as it stood at the decision and the rows leaving it, drawn until their exit is over (spec E1, critique §6 #2).
  const [exit, setExit] = useState<{ rows: PendingTask[]; ids: string[] } | null>(null)
  // The open notification someone else decided first (409 on its single decision): it stays open, read-only, saying so.
  const [decidedElsewhere, setDecidedElsewhere] = useState<string | null>(null)

  const stale = decided.filter((decision) => tasks.dataUpdatedAt <= decision.seen).flatMap((decision) => decision.ids)
  const list = (tasks.data ?? []).filter((task) => !stale.includes(task.id))
  const shown = exit?.rows ?? list
  // Rows the server no longer lists (someone else decided them) drop out of the selection.
  const chosen = list.filter((task) => selected.includes(task.id))
  const pointValue = (task: PendingTask) => pointDrafts[task.id] ?? (reviewerSetsPoints(task) ? '' : String(task.points))
  const missingPoints = chosen.some((task) => pointValue(task) === '')
  const tooMany = chosen.length > BATCH_LIMIT
  const total = chosen.reduce((sum, task) => sum + (Number(pointValue(task)) || 0), 0)

  // The queue's open record: the one the address names, else the first notification (shown, not written).
  const requested = queueRecordOf(search)
  const openId = split ? requested ?? list[0]?.id ?? null : requested
  // A person pressed in the notification opens in its place, the notification kept in the address (ADR-0029, bilet 04).
  const openRecord = openRecordOf(search)
  const openPerson = openRecord?.kind === 'person' ? openRecord : null
  // The record as a page of its own, in place of the list.
  const recordPage = split === false && (!!requested || !!openPerson)
  const listHref = queueRecordHref(pathname, search, null)
  const opened = useQuery({ queryKey: taskKeys.record(openId ?? ''), queryFn: () => fetchTaskRecord(openId!), staleTime: FRESH.short, enabled: !!openId })
  const missing = opened.error instanceof ApiError && (opened.error.status === 404 || opened.error.status === 403)
  const elsewhere = !!opened.data?.department && opened.data.department !== department
  const unusable = hasQueueRecord(search) && (!requested || (requested === openId && (missing || elsewhere)))
  const selectHref = (id: string | null) => queueRecordHref(pathname, search, id)
  // A selection is never a step in history: the address is replaced (ADR-0024).
  const select = (id: string | null) => {
    const to = selectHref(id)
    if (!navigation?.open(to, 'replace')) router.replace(to, { scroll: false })
  }
  useEffect(() => {
    if (split === null || !unusable) return
    // A record that is gone or in the other department: the first notification instead, in place of the address.
    const to = queueRecordHref(pathname, search, null)
    if (!navigation?.open(to, 'replace')) router.replace(to, { scroll: false })
  }, [split, unusable, pathname, search, navigation, router])
  // A notification link saved before the queue (?peek=task:<id>) names the same notification: turned into ?kayit= in place.
  const savedPeek = parsePeek(new URLSearchParams(search).get('peek'))
  useEffect(() => {
    if (savedPeek?.kind !== 'task') return
    const params = new URLSearchParams(search)
    params.delete('peek')
    const to = queueRecordHref(pathname, params.toString(), savedPeek.id)
    if (!navigation?.open(to, 'replace')) router.replace(to, { scroll: false })
  }, [savedPeek?.kind, savedPeek?.id, pathname, search, navigation, router])
  const openTask = list.find((task) => task.id === openId)
  // The person's tasks are asked beside the record, not after it: the list already names the person (görsel inceleme 8).
  const openTasks = usePeriodTasks(department, noticeTasksQuery(openTask ?? { id: '', assistant: { id: '' } }, recordTasksOf(search)), !!openTask)
  // A person or an exam opened from the record offers the way back to this notification by its person's name.
  const noticeLabel = openId && opened.data ? `${nameWithGenitive(opened.data.assistant.name)} bildirimi` : undefined
  useRecordSourceLabel(noticeLabel)
  // The person opened from the notification, and the way back to it.
  const noticeHref = peekHref(pathname, search, null)
  const backToNotice = () => navigation ? navigation.close(noticeHref) : router.replace(noticeHref, { scroll: false })
  const person = useEntityRecord(openPerson, openPerson
    ? { personId: openPerson.id, backHref: noticeHref, backLabel: noticeLabel ?? 'Bildirime dön', onBack: backToNotice, headingLevel: recordPage ? 1 : 2 }
    : undefined)
  // In the queue pane focus moves to the person's name once it has arrived, as it does in a record panel.
  const personPane = useRef<HTMLDivElement>(null)
  const personShown = split && openPerson && person.title ? openPerson.id : null
  useLayoutEffect(() => {
    const heading = personShown ? personPane.current?.querySelector<HTMLElement>('h2') : null
    if (!heading) return
    if (!heading.hasAttribute('tabindex')) heading.tabIndex = -1
    heading.focus({ preventScroll: true })
  }, [personShown])
  const review = useMutation({
    mutationFn: (action: 'approve' | 'reject') => {
      const taskIds = chosen.map((task) => task.id)
      return reviewTaskDecision(action === 'approve'
        ? { taskIds, action, points: Object.fromEntries(chosen.map((task) => [task.id, Number(pointValue(task))])) }
        : { taskIds, action, rejectionReason: reason.trim() })
    },
    onSuccess: async (data, action) => {
      notify(action === 'approve' ? `${data.count} kayıt onaylandı.` : `${data.count} kayıt reddedildi.`)
      setDraft((current) => ({ ...current, selected: [] }))
      await leave(data.tasks.map((task) => task.id))
    },
    onError: askAgainOnConflict,
  })
  // The open record alone, by today's single decision; the points are the row's draft (one value, two places).
  const decide = useMutation({
    mutationFn: ({ action, task }: { action: 'approve' | 'reject'; task: PendingTask }) => reviewTaskDecision(action === 'approve'
      ? { taskId: task.id, action, points: Number(pointValue(task)) }
      : { taskId: task.id, action, rejectionReason: reason.trim() }),
    onSuccess: async (data, { action, task }) => {
      notify(taskDecisionNotice(action, data, task.id, 'Kayıt reddedildi.'))
      await leave(data.tasks.map(({ id }) => id))
    },
    onError: (error, { task }) => {
      askAgainOnConflict(error)
      if (!(error instanceof ApiError && error.status === 409)) return
      // The record is asked again too, and it stays the open one when the list no longer has it.
      setDecidedElsewhere(task.id)
      setRejecting(false)
      setReason('')
      void queryClient.invalidateQueries({ queryKey: taskKeys.record(task.id) })
      if (!requested) select(task.id)
    },
  })

  // Only now, with the server's answer, do the rows leave (invariant 11). A second decision mid-exit joins the first.
  // A decision older than the list on screen has nothing left to hide. A decided row leaves the selection too.
  async function leave(ids: string[]) {
    if (ids.length > 0) {
      setDecided((current) => [...current.filter((decision) => tasks.dataUpdatedAt <= decision.seen), { ids, seen: tasks.dataUpdatedAt }])
      setExit((current) => ({ rows: current?.rows ?? shown, ids: [...(current?.ids ?? []), ...ids] }))
      // The queue moves on: the next notification in the same order, else the one before; none left, the empty queue.
      // Without `kayit` the first is open, and the first left is the next already.
      if (requested && openId && ids.includes(openId)) {
        const at = list.findIndex((task) => task.id === openId)
        const open = (task: PendingTask) => !ids.includes(task.id)
        select((list.slice(at + 1).find(open) ?? list.slice(0, Math.max(at, 0)).reverse().find(open))?.id ?? null)
      }
    }
    setRejecting(false)
    setReason('')
    clearDraft(ids)
    await invalidateFor(queryClient, 'taskApproved', department)
  }
  // Two Temsilci can work at once: a notification the other already decided (409) is said in the bar (the open one in its
  // record), and the list is asked again so it drops out.
  function askAgainOnConflict(error: Error) {
    if (error instanceof ApiError && error.status === 409) void tasks.refetch()
  }
  const duty = useMutation({
    mutationFn: ({ changeId, action }: { changeId: string; action: 'approve' | 'reject' }) => apiFetch<{ message: string }>('/api/pending-duty', { method: 'PUT', json: { changeId, action } }),
    onSuccess: async (_data, { action }) => {
      notify(action === 'approve' ? 'Değişiklik onaylandı.' : 'Değişiklik reddedildi.')
      await invalidateFor(queryClient, 'roleOrDutyChanged', department)
    },
  })

  useEffect(() => {
    if (!exit) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const timer = setTimeout(() => {
      setExit(null)
      // The bar and the focused rows are gone; give focus a place instead of the page body.
      const active = document.activeElement
      const heading = root.current?.querySelector<HTMLElement>('h1')
      if (heading && (!active || active === document.body || !active.isConnected)) {
        heading.tabIndex = -1
        heading.focus()
      }
    }, reduced ? ROW_FADE_MS : ROW_EXIT_MS)
    return () => clearTimeout(timer)
  }, [exit])

  const toggle = (id: string, on: boolean) => {
    if (on) setDraft((current) => ({ ...current, selected: [...current.selected, id] }))
    else clearDraft([id])
  }
  // Up and down walk the list like Linear's inbox; each step is a selection, so it replaces the address too.
  const moveSelection = (event: KeyboardEvent<HTMLUListElement>) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
    const links = [...event.currentTarget.querySelectorAll<HTMLAnchorElement>('a[data-record-focus^="approval:"]')]
    const at = links.indexOf(document.activeElement as HTMLAnchorElement)
    const next = at < 0 ? undefined : links[at + (event.key === 'ArrowDown' ? 1 : -1)]
    if (!next) return
    event.preventDefault()
    next.focus()
    next.click()
  }

  const allChosen = list.length > 0 && chosen.length === Math.min(list.length, BATCH_LIMIT)
  const count = chosen.length

  // The row's points draft, editable in the row, or for the open notification in its decision bar only: one value, one
  // field on screen. Figure and unit sit in one box and read as one value ("2 puan"); in the bar the box is drawn and as
  // tall as the buttons beside it. The open row says the value in the same box, so the column does not move.
  const pointsBox = (place: 'row' | 'bar') => cn(
    'flex shrink-0 items-center justify-end gap-1 rounded-control border px-2 text-meta',
    place === 'bar' ? 'border-control-border bg-surface' : 'border-transparent hover:border-control-border has-focus-visible:border-control-border',
  )
  const pointsFigure = 'text-right text-base not-any-pointer-coarse:text-sm text-ink tabular-nums'
  const pointsField = (task: PendingTask, place: 'row' | 'bar' = 'row') => (
                        <label className={cn(pointsBox(place), 'has-focus-visible:outline-2 has-focus-visible:outline-offset-1 has-focus-visible:outline-dept')}>
                          <input
                            type="number"
                            inputMode="numeric"
                            min={0}
                            max={1000}
                            step={1}
                            aria-label={`${task.description} puanı`}
                            value={pointValue(task)}
                            disabled={review.isPending || decide.isPending}
                            onChange={(event) => {
                              const value = event.target.value
                              setDraft((current) => ({ ...current, points: { ...current.points, [task.id]: value } }))
                            }}
                            className={cn(
                              pointsFigure,
                              'w-[4ch] min-w-0 appearance-none border-0 bg-transparent p-0 outline-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none',
                              place === 'bar' ? 'h-[calc(var(--control-h)-2px)]' : 'h-11 lg:not-any-pointer-coarse:h-9',
                            )}
                          />
                          <span>puan</span>
                        </label>
  )
  const pointsText = (task: PendingTask) => (
    <span className={cn(pointsBox('row'), 'h-11 lg:not-any-pointer-coarse:h-9')}>
      {pointValue(task) === '' ? 'Puan yok' : <><span className={cn(pointsFigure, 'w-[4ch]')}>{pointValue(task)}</span>{' '}<span>puan</span></>}
    </span>
  )
  const linkDepartment = user.role === 'dekan' ? department : undefined
  const shownRecord = opened.data && !unusable ? opened.data : undefined
  // The notification decided in the record's bar: the open one, while it waits in the list.
  const barTask = !openPerson && openTask && shownRecord?.status === 'pending' ? openTask : undefined
  const recordPane = openPerson ? (
    <div ref={personPane} className="flex flex-col gap-4">
      {/* On a phone the page's own head row holds the way back. */}
      {split && <BackLink href={noticeHref} label={noticeLabel ?? 'Bildirime dön'} onClick={(event) => { if (isPrimaryLink(event)) { event.preventDefault(); backToNotice() } }} />}
      {person.body}
    </div>
  ) : !openId ? (
    <EmptyLine text="Onay bekleyen kayıt yok. Yeni bildirim gelince Gelen kutusunda da görünür." />
  ) : shownRecord ? (
    <div className="flex flex-col gap-8">
      {decidedElsewhere === openId && <FormError>Bu bildirimi sizden önce başka biri işledi.</FormError>}
      {shownRecord.status !== 'pending' && <p role="status" className="text-meta">Bu bildirim işlendi.</p>}
      <TaskRecordBody task={shownRecord} viewerId={user.id} headingLevel={recordPage ? 1 : 2} />
      <NoticePeriodTasks notice={shownRecord} department={department} linkDepartment={linkDepartment} />
    </div>
  ) : opened.isError && !unusable ? (
    <ErrorBlock message="Kayıt alınamadı." onRetry={() => opened.refetch()} />
  ) : <RecordSkeleton />

  const lists = (
        <div className={cn('flex flex-col gap-8 lg:gap-10', split && count > 0 && 'pb-32')}>
          <section aria-label="Onay bekleyen kayıtlar" className="min-w-0">
            {tasks.isError ? (
              <p role="alert" className="text-body text-danger">Görev onayları alınamadı.</p>
            ) : shown.length === 0 ? (
              // In the queue the empty record pane says it.
              split && !openId ? null : <EmptyLine text="Onay bekleyen kayıt yok. Yeni bildirim gelince Gelen kutusunda da görünür." />
            ) : (
              <>
                {/* The whole line is the target (44 px on a phone); the box is drawn like a Row's. */}
                <label className="group/select relative mb-2 flex min-h-11 w-fit cursor-pointer items-center gap-3 text-section-label lg:not-any-pointer-coarse:min-h-8">
                  <input
                    type="checkbox"
                    checked={allChosen}
                    onChange={(event) => {
                      if (event.currentTarget.checked) setDraft((current) => ({ ...current, selected: list.slice(0, BATCH_LIMIT).map((task) => task.id) }))
                      else clearDraft(selected)
                    }}
                    className="absolute inset-0 size-full cursor-pointer appearance-none opacity-0"
                  />
                  <span aria-hidden="true" className="flex size-5 shrink-0 items-center justify-center rounded-control border border-control-border bg-surface text-on-accent group-has-checked/select:border-dept group-has-checked/select:bg-dept group-has-focus-visible/select:outline-2 group-has-focus-visible/select:outline-offset-2 group-has-focus-visible/select:outline-dept lg:size-4">
                    <Check strokeWidth={2.5} className="hidden size-3.5 group-has-checked/select:block lg:size-3" />
                  </span>
                  {list.length > BATCH_LIMIT ? `Tümünü seç (ilk ${BATCH_LIMIT})` : 'Tümünü seç'}
                </label>
                <ul onKeyDown={split ? moveSelection : undefined}>
                  {shown.map((task) => {
                    // The row itself opens the notification: beside the list in the queue (a selection, replaced),
                    // else as the record's own page (a step, pushed).
                    const { href, ...linkProps } = recordLink(selectHref(task.id), `approval:${task.id}`, split ? 'replace' : 'open')
                    return (
                    <Row
                      key={task.id}
                      leaving={exit?.ids.includes(task.id)}
                      title={task.description}
                      meta={reviewerSetsPoints(task) ? `${task.assistant.name}, ${formatDay(task.date, 'short')}, puanı siz belirleyin` : `${task.assistant.name}, ${formatDay(task.date, 'short')}`}
                      selectable
                      selected={selected.includes(task.id)}
                      onSelectedChange={(on) => toggle(task.id, on)}
                      href={href}
                      linkProps={linkProps}
                      replace={!!split}
                      scroll={false}
                      current={!!split && task.id === openId}
                      // The open notification's points are set in its bar; its row says the value (the aside stays, so
                      // the row keeps its link and focus when it becomes the open one).
                      aside={task.id === barTask?.id ? pointsText(task) : pointsField(task)}
                    />
                    )
                  })}
                </ul>
              </>
            )}
          </section>

          <section aria-label="Daimi görev değişiklikleri" className="min-w-0">
            <SectionLabel>Daimi görev değişiklikleri</SectionLabel>
            {duties.isError ? (
              <p role="alert" className="text-body text-danger">Daimi görev onayları alınamadı.</p>
            ) : !duties.data?.length ? (
              <EmptyLine text="Bekleyen değişiklik yok." />
            ) : (
              <ul>
                {duties.data.map((change) => {
                  const busy = duty.isPending && duty.variables?.changeId === change.id
                  return (
                    <Row
                      key={change.id}
                      title={change.dutyName}
                      meta={`${change.assistant.name}, ${changeLabel[change.changeType] ?? 'Düzenleme'}`}
                      aside={(
                        <div className="flex gap-2">
                          <Button variant="secondary" disabled={duty.isPending} onClick={() => duty.mutate({ changeId: change.id, action: 'reject' })}>Reddet</Button>
                          <Button variant="secondary" disabled={duty.isPending} aria-busy={busy || undefined} onClick={() => duty.mutate({ changeId: change.id, action: 'approve' })}>{busy && duty.variables?.action === 'approve' ? 'Gönderiliyor' : 'Onayla'}</Button>
                        </div>
                      )}
                    />
                  )
                })}
              </ul>
            )}
            {duty.isError && <FormError className="mt-2">{duty.error.message}</FormError>}
          </section>
        </div>
  )

  // The chosen rows' one decision: floating at the foot of the page, or in the queue pinned under the list.
  const bulkBar = (
    <>
      {review.isError && rejecting !== 'bulk' && <FormError className={cn('mb-2', !split && 'rounded-control bg-surface px-3 py-2')}>{review.error.message}</FormError>}
      <ActionBar
        floating={!split}
        note={tooMany
          ? `Bir seferde en fazla ${BATCH_LIMIT} kayıt onaylanabilir.`
          : missingPoints ? 'Seçtiğiniz kayıtlardan birine puan verin.' : `${count} kayıt seçili, toplam ${formatPoints(total)}${list.length > BATCH_LIMIT && count === BATCH_LIMIT ? `. Bir seferde en fazla ${BATCH_LIMIT} kayıt.` : ''}`}
        secondary={{ label: 'Reddet', onClick: () => { review.reset(); setRejecting('bulk') }, disabled: review.isPending || tooMany }}
        primary={{ label: `${count} kaydı onayla`, onClick: () => review.mutateAsync('approve').catch(() => undefined), pending: review.isPending && review.variables === 'approve', disabled: missingPoints || tooMany }}
      />
    </>
  )
  // The open notification's decision under its record, while it waits in the list. Its points are its row's draft.
  const openPoints = barTask ? pointValue(barTask) : ''
  const recordBar = barTask && shownRecord ? (
    <>
      {decide.isError && rejecting !== 'single' && decidedElsewhere !== barTask.id && <FormError className="mb-2">{decide.error.message}</FormError>}
      {/* Bottom-aligned: on a phone the note stands above the buttons, and the points box keeps the buttons' line. */}
      <div className="flex min-w-0 items-end gap-3">
        {pointsField(barTask, 'bar')}
        <div className="min-w-0 flex-1">
          <ActionBar
            // With rows chosen in the queue, their bulk approval is the screen's one filled button (DESIGN.md).
            muted={!!split && count > 0}
            // The tasks are a look for a duplicate, not a condition: Onayla stays usable while they load, and the bar says so.
            note={[
              openPoints === '' ? 'Onaylamak için puan verin.' : approveNote(decisionConsequence(shownRecord, Number(openPoints)), barTask.assistant.name) ?? `Onaylanırsa ${formatPoints(Number(openPoints))} eklenir.`,
              openTasks.isPending && 'Kişinin görevleri yükleniyor.',
            ].filter(Boolean).join(' ')}
            secondary={{ label: 'Reddet', onClick: () => { decide.reset(); setRejecting('single') }, disabled: decide.isPending }}
            primary={{ label: 'Onayla', onClick: () => decide.mutateAsync({ action: 'approve', task: barTask }).catch(() => undefined), pending: decide.isPending && decide.variables?.action === 'approve', disabled: openPoints === '' }}
          />
        </div>
      </div>
    </>
  ) : undefined
  const rejected = rejecting === 'single' ? (openTask ? [openTask] : []) : chosen
  const rejectPeople = [...new Set(rejected.map((task) => task.assistant.name))]
  const rejectBusy = rejecting === 'single' ? decide : review

  return (
    <div ref={root} className={cn('w-full min-w-0', count > 0 && !split && !recordPage && 'pb-32')}>
      {recordPage ? (
        <RecordContainer
          mode="page"
          backHref={openPerson ? noticeHref : listHref}
          backLabel={openPerson ? noticeLabel ?? 'Bildirime dön' : 'Onaylar'}
          // From the list, the step back in history (the list keeps its scroll and focus); from a bell or an e-mail link,
          // the list in place of the record. A person goes back to the notification it was opened from.
          onClose={openPerson ? backToNotice : () => navigation ? navigation.close(listHref, navigation.origin?.href === listHref) : router.push(listHref, { scroll: false })}
          recordKey={openPerson ? (person.title ? `person:${openPerson.id}` : undefined) : shownRecord ? openId ?? undefined : undefined}
          footer={recordBar}
        >
          {recordPane}
        </RecordContainer>
      ) : <PageHeader title="Onaylar" back={<ScreenReturn />} />}

      {recordPage ? null : split === null && requested ? (
        <RecordSkeleton />
      ) : tasks.isPending || duties.isPending ? (
        <ListSkeleton rows={4} />
      ) : tasks.isError && duties.isError ? (
        <ErrorBlock message="Onaylar alınamadı. Bağlantınızı kontrol edip yeniden deneyin." onRetry={() => { tasks.refetch(); duties.refetch() }} />
      ) : split ? (
        <QueueLayout list={lists} listFooter={count > 0 ? bulkBar : undefined} record={recordPane} recordLabel={openPerson ? 'Kişi kaydı' : 'Seçili bildirim'} footer={recordBar} />
      ) : lists}

      {count > 0 && !split && !recordPage && (
        <div className="fixed inset-x-0 bottom-[calc(var(--phone-tabs-space)+var(--keyboard-inset)+0.75rem)] z-30 px-4 lg:right-(--shell-gap) lg:bottom-6 lg:left-(--sidebar-w)">
          <div className="mx-auto w-full max-w-(--read-w)">
            {bulkBar}
          </div>
        </div>
      )}

      <DecisionDialog
        open={!!rejecting}
        onOpenChange={(open) => { if (!open) { setRejecting(false); setReason('') } }}
        title="Neden reddediyorsunuz?"
        description={`Gerekçe bildirim olarak şu ${rejectPeople.length > 1 ? 'kişilere' : 'kişiye'} gider: ${rejectPeople.join(', ')}.`}
        actions={{ primary: {
          label: rejected.length > 1 ? `${rejected.length} kaydı reddet` : 'Reddet',
          onClick: () => (rejecting === 'single' && openTask ? decide.mutateAsync({ action: 'reject', task: openTask }) : review.mutateAsync('reject')).catch(() => undefined),
          pending: rejectBusy.isPending && (rejecting === 'single' ? decide.variables?.action : review.variables) === 'reject',
          disabled: !reason.trim(),
        } }}
      >
        <RejectReasonField id="approvals-reject-reason" placeholder="Örneğin: tutanak imzasız teslim edildi." value={reason} onChange={setReason} disabled={rejectBusy.isPending} error={rejectBusy.isError && rejecting ? rejectBusy.error?.message : undefined} />
      </DecisionDialog>
    </div>
  )
}

// What approving the open record does with the points on screen: the server's total before it, plus the draft. A
// notification whose points the reviewer sets has no total from the server; it says only what is added.
function decisionConsequence(task: TaskRecordDto, points: number): { kind: 'approve'; points: number; totalAfter: number } | null {
  if (task.consequence?.kind !== 'approve') return null
  return { kind: 'approve', points, totalAfter: task.consequence.totalAfter - task.consequence.points + points }
}
