'use client'

import { useRef, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ActionBar, DecisionDialog, Field, fieldTextarea, FormError, notify, RecordActions, RecordGrid, RecordMenu, timeRange, useDesktopPointer } from '@/components/design-system'
import { usePortalContext } from '@/components/app-shell/portal-context'
import { EntityLink } from '@/components/entity/entity-link'
import { useApprovalDraft, useScreenCommand } from '@/components/entity/record-navigation-context'
import { answerTask, reviewTaskDecision, taskDecisionNotice, type TaskAnswer } from '@/features/tasks/task-decision'
import type { TaskStatus } from '@/features/tasks/types'
import { apiFetch } from '@/lib/api-client'
import { formatDay, formatPoints, numberWithCase, taskOrigin } from '@/lib/format'
import { invalidateFor } from '@/lib/query-invalidation'
import { linkDepartment, recordHref } from '@/lib/record-links'

export type TaskRecordDto = {
  id: string
  description: string
  status: TaskStatus
  points: number
  date: string
  hoursWorked: string | null
  source: string
  notes: string | null
  rejectionReason: string | null
  category: { name: string } | null
  assignedBy: { id: string; name: string } | null
  assistant: { id: string; name: string }
  // The department the task belongs to (its person's), so a queue can tell a record of the other department.
  department?: 'GMIM' | 'DUIM'
  exam: { id: string; courseCode: string; courseName: string; date: string; timeSlot: string; classroom: string | null } | null
  // What answering does (D2b); null when there is nothing for this reader to answer or predict.
  consequence?: TaskConsequence | null
}

export type TaskConsequence =
  | { kind: 'accept'; points: number; rankNow: number | null; rankAfter: number | null; total: number }
  | { kind: 'accept_on_behalf'; points: number; totalAfter: number }
  | { kind: 'approve'; points: number; totalAfter: number }

// The muted line above the Triage buttons (canvas T 02): the numbers come from the server, the sentence from here.
export function acceptNote(consequence: TaskConsequence | null | undefined, personName?: string): string | undefined {
  if (consequence?.kind === 'accept_on_behalf') {
    const prefix = personName ? `${personName} adına: k` : 'K'
    const tail = consequence.points === 0 ? `${consequence.totalAfter} puanda kalır.` : `${consequence.totalAfter} puana çıkar.`
    return `${prefix}abul edilirse ${formatPoints(consequence.points)} eklenir, ${tail}`
  }
  if (consequence?.kind !== 'accept') return undefined
  const added = `Kabul ederseniz ${formatPoints(consequence.points)} eklenir`
  const { rankNow, rankAfter } = consequence
  if (rankNow === null || rankAfter === null) return `${added}.`
  if (rankNow === rankAfter) return `${added}, sıranız ${rankNow} olarak kalır.`
  return `${added}, sıranız ${numberWithCase(rankNow, 'from')} ${numberWithCase(rankAfter, 'to')} çıkar.`
}

// The reader's own task on the phone: Reddet opens a page of its own for the reason (D2b, canvas T 04).
export function taskRejectHref(id: string, department?: 'GMIM' | 'DUIM'): string {
  const [path, query] = recordHref('task', id, department).split('?')
  return `${path}/reddet${query ? `?${query}` : ''}`
}

export function fetchTaskRecord(id: string): Promise<TaskRecordDto> {
  return apiFetch<TaskRecordDto>(`/api/tasks/${encodeURIComponent(id)}`)
}

// The Süre field is free text; a bare number ("3", "1,5") is hours.
function workedTime(hours: string): string {
  const text = hours.trim()
  return /^\d+([.,]\d+)?$/.test(text) ? `${text} saat` : text
}

// The task record (brief §9.3, canvas T 02 and M 02): the same grid and the same Triage bar on the record page, in the
// desktop panel beside the task list, and in the Peek. Only the container and the title's heading level differ.
export function TaskRecordBody({ task, viewerId, headingLevel = 2 }: { task: TaskRecordDto; viewerId: string; headingLevel?: 1 | 2 }) {
  const own = task.assistant.id === viewerId
  return (
    <RecordGrid
      title={task.description}
      fullTitle
      headingLevel={headingLevel}
      status={task.status}
      perspective={own ? 'self' : 'manager'}
      origin={taskOrigin(task.source)}
      kind={task.category?.name}
      keyRows={[
        // With a time the year is left out, so "16 Aralık Çarşamba, 10:00–12:00" stays on one line (ADR-0017 3-B).
        { label: 'Ne zaman', value: formatDay(task.exam?.date ?? task.date, task.exam ? 'weekday' : 'long'), detail: task.exam ? timeRange(task.exam.timeSlot) : undefined },
        ...(task.exam?.classroom ? [{ label: 'Nerede', value: task.exam.classroom }] : []),
        // The time a person reported working, so the approver sees it; a supervision's time is already in 'Ne zaman'.
        ...(task.hoursWorked?.trim() && !task.exam ? [{ label: 'Süre', value: workedTime(task.hoursWorked) }] : []),
      ]}
      rows={[
        ...(own ? [] : [{ label: 'Kişi', value: <EntityLink kind="person" id={task.assistant.id}>{task.assistant.name}</EntityLink> }]),
        ...(task.assignedBy ? [{ label: 'Atayan', value: <EntityLink kind="person" id={task.assignedBy.id}>{task.assignedBy.name}</EntityLink> }] : []),
        // A supervision's exam is a record of its own (gezinme modeli §2); a manager reaches it from the task (E1 bilet 07).
        ...(task.exam && !own ? [{ label: 'Sınav', value: <EntityLink kind="exam" id={task.exam.id}>{`${task.exam.courseCode} ${task.exam.courseName}`}</EntityLink> }] : []),
        { label: 'Puan', value: formatPoints(task.points) },
        ...(task.rejectionReason ? [{ label: 'Ret sebebi', value: task.rejectionReason }] : []),
      ]}
      description={task.notes ?? undefined}
    />
  )
}

// The one rule for the Triage bar: the reader's own waiting task, or (Q3) another person's waiting task when the
// server confirmed this manager may answer on their behalf (`accept_on_behalf`). Containers ask it before they reserve
// a footer, so a task nobody here can answer gets no empty band.
export function awaitsOwnAnswer(task: TaskRecordDto, viewerId: string | undefined): boolean {
  return !!viewerId && task.status === 'assigned' && (task.assistant.id === viewerId || task.consequence?.kind === 'accept_on_behalf')
}

// Accept or reject the reader's own task. Success is said after the server wrote it (spec invariant 11); no "Geri al"
// (decision 11). The mutation stays pending until the record has its new status, so an answered task never looks open.
export function useTaskAnswer(task: TaskRecordDto, onDone?: (answer: TaskAnswer) => void) {
  const { department } = usePortalContext()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: TaskAnswer) => answerTask({ taskId: task.id, ...input }),
    onSuccess: (result, input) => {
      notify(taskDecisionNotice(input.action, result, task.id, 'Görev reddedildi.'))
      onDone?.(input)
      return invalidateFor(queryClient, 'taskResponded', task.department ?? department)
    },
  })
}

export const REJECT_REASON_LIMIT = 500

// The reason field, shared by the desktop dialog and the phone page.
export function RejectReasonField({ id, value, onChange, disabled, error, autoFocus, placeholder = 'Örneğin: aynı saatte dersim var.' }: { id: string; value: string; onChange: (value: string) => void; disabled?: boolean; error?: string; autoFocus?: boolean; placeholder?: string }) {
  return (
    <Field id={id} label="Gerekçe" error={error}>
      {(control) => (
        <textarea
          {...control}
          rows={3}
          required
          maxLength={REJECT_REASON_LIMIT}
          value={value}
          disabled={disabled}
          autoFocus={autoFocus}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className={fieldTextarea}
        />
      )}
    </Field>
  )
}

// The Triage bar: drawn only when awaitsOwnAnswer holds. The desktop asks the reason in a dialog (canvas M 11);
// the phone opens the reject page.
export function TaskTriage({ task, viewerId }: { task: TaskRecordDto; viewerId: string }) {
  const { user, department } = usePortalContext()
  const command = useScreenCommand()
  const desktop = useDesktopPointer()
  const [rejecting, setRejecting] = useState(false)
  const [reason, setReason] = useState('')
  const answer = useTaskAnswer(task, () => { setRejecting(false); setReason('') })
  if (!awaitsOwnAnswer(task, viewerId)) return null

  const send = (input: TaskAnswer) => answer.mutateAsync(input).catch(() => undefined)
  const own = task.assistant.id === viewerId
  const accepting = answer.isPending && answer.variables?.action === 'accept'
  const refusing = answer.isPending && answer.variables?.action === 'reject'
  const reject = () => {
    answer.reset()
    if (desktop) setRejecting(true)
    // The reject page goes back to this record by history, and focus comes back to Reddet (ADR-0029 madde 5).
    else command(taskRejectHref(task.id, linkDepartment(user, department)), `task-reject:${task.id}`)
  }
  return (
    <>
      {answer.isError && !rejecting && <FormError className="mb-2">{answer.error.message}</FormError>}
      <ActionBar
        note={acceptNote(task.consequence, task.assistant.name)}
        secondary={{ label: 'Reddet', focusKey: `task-reject:${task.id}`, onClick: reject, disabled: answer.isPending }}
        primary={{ label: 'Kabul et', onClick: () => send({ action: 'accept' }), pending: accepting }}
      />
      <DecisionDialog
        open={rejecting}
        onOpenChange={(open) => { setRejecting(open); if (!open) setReason('') }}
        title={own ? 'Neden reddediyorsunuz?' : 'Neden reddediliyor?'}
        description={own ? 'Gerekçeniz temsilciye gider, temsilci başka birini atar.' : `Gerekçe bildirim olarak şu kişiye gider: ${task.assistant.name}.`}
        actions={{ primary: { label: 'Reddet', onClick: () => send({ action: 'reject', rejectionReason: reason.trim() }), pending: refusing, disabled: !reason.trim() } }}
      >
        <RejectReasonField id="task-reject-reason" value={reason} onChange={setReason} disabled={refusing} error={answer.isError ? answer.error.message : undefined} />
      </DecisionDialog>
    </>
  )
}

// A manager deletes a task from its record, where they have read it (it left the list rows in D3), from the "•••" in
// the record head. Approved points
// are taken back by the server; the dialog says so.
export function TaskDelete({ task, afterDelete }: { task: TaskRecordDto; afterDelete: () => void }) {
  const { department } = usePortalContext()
  const queryClient = useQueryClient()
  const [asking, setAsking] = useState(false)
  const more = useRef<HTMLButtonElement>(null)
  const remove = useMutation({
    mutationFn: () => apiFetch(`/api/delete-task?id=${encodeURIComponent(task.id)}`, { method: 'DELETE' }),
    onSuccess: async () => {
      notify('Görev silindi.')
      setAsking(false)
      afterDelete()
      await invalidateFor(queryClient, 'taskDeleted', task.department ?? department)
    },
    onError: () => setAsking(false),
  })
  return (
    <>
      <RecordActions>
        <RecordMenu ref={more} label="Görev işlemleri" items={[{ label: 'Görevi sil', danger: true, onSelect: () => { remove.reset(); setAsking(true) } }]} />
      </RecordActions>
      {remove.isError && <FormError className="mt-8">{remove.error.message}</FormError>}
      <DecisionDialog
        open={asking}
        onOpenChange={setAsking}
        returnFocus={() => more.current}
        title="Bu görev kaydı silinsin mi?"
        description="Onaylanmış puan varsa geri alınır."
        actions={{ danger: true, primary: { label: 'Görevi sil', pending: remove.isPending, onClick: () => remove.mutateAsync().catch(() => undefined) } }}
      />
    </>
  )
}

// The manager's note under a pending record (canvas M 02): the person's new total, from the server.
export function approveNote(consequence: TaskConsequence | null | undefined, personName: string): string | undefined {
  if (consequence?.kind !== 'approve') return undefined
  const added = `Onaylanırsa ${formatPoints(consequence.points)} eklenir`
  if (consequence.points === 0) return `${added}, ${personName} toplamda ${consequence.totalAfter} puanda kalır.`
  return `${added}, ${personName} ${consequence.totalAfter} puana çıkar.`
}

// A manager's decision on a pending record (D4): only when the server could say what approving does, so a report whose
// points the reviewer sets is scored on Onaylar, where the points field is.
export function awaitsReview(task: TaskRecordDto): boolean {
  return task.status === 'pending' && task.consequence?.kind === 'approve'
}

export function TaskReview({ task }: { task: TaskRecordDto }) {
  const { department } = usePortalContext()
  const { clearDraft } = useApprovalDraft()
  const queryClient = useQueryClient()
  const [rejecting, setRejecting] = useState(false)
  const [reason, setReason] = useState('')
  const review = useMutation({
    mutationFn: (action: 'approve' | 'reject') => reviewTaskDecision({ taskId: task.id, action, ...(action === 'reject' ? { rejectionReason: reason.trim() } : {}) }),
    onSuccess: (result, action) => {
      notify(taskDecisionNotice(action, result, task.id, 'Kayıt reddedildi.'))
      clearDraft(result.tasks.map(({ id }) => id))
      setRejecting(false)
      setReason('')
      return invalidateFor(queryClient, 'taskApproved', task.department ?? department)
    },
  })
  if (!awaitsReview(task)) return null
  const send = (action: 'approve' | 'reject') => review.mutateAsync(action).catch(() => undefined)
  return (
    <>
      {review.isError && !rejecting && <FormError className="mb-2">{review.error.message}</FormError>}
      <ActionBar
        note={approveNote(task.consequence, task.assistant.name)}
        secondary={{ label: 'Reddet', onClick: () => { review.reset(); setRejecting(true) }, disabled: review.isPending }}
        primary={{ label: 'Onayla', onClick: () => send('approve'), pending: review.isPending && review.variables === 'approve' }}
      />
      <DecisionDialog
        open={rejecting}
        onOpenChange={(open) => { setRejecting(open); if (!open) setReason('') }}
        title="Neden reddediyorsunuz?"
        description={`Gerekçe bildirim olarak şu kişiye gider: ${task.assistant.name}.`}
        actions={{ primary: { label: 'Reddet', onClick: () => send('reject'), pending: review.isPending && review.variables === 'reject', disabled: !reason.trim() } }}
      >
        <RejectReasonField id="task-review-reason" placeholder="Örneğin: tutanak imzasız teslim edildi." value={reason} onChange={setReason} disabled={review.isPending} error={review.isError && rejecting ? review.error.message : undefined} />
      </DecisionDialog>
    </>
  )
}
