'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ActionBar, DecisionDialog, notify, RecordGrid, useDesktopPointer } from '@/components/design-system'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { usePortalContext } from '@/components/app-shell/portal-context'
import { EntityLink } from '@/components/entity/entity-link'
import type { TaskStatus } from '@/features/tasks/types'
import { apiFetch } from '@/lib/api-client'
import { formatDay, formatPoints, formatTimeSlot, numberWithCase, taskOrigin } from '@/lib/format'
import { invalidateFor } from '@/lib/query-invalidation'
import { recordHref } from '@/lib/record-links'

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
  exam: { id: string; courseCode: string; courseName: string; date: string; timeSlot: string; classroom: string | null } | null
  // What answering does (D2b); null when there is nothing for this reader to answer or predict.
  consequence?: TaskConsequence | null
}

export type TaskConsequence =
  | { kind: 'accept'; points: number; rankNow: number | null; rankAfter: number | null; total: number }
  | { kind: 'approve'; points: number; totalAfter: number }

// The muted line above the Triage buttons (canvas T 02): the numbers come from the server, the sentence from here.
export function acceptNote(consequence: TaskConsequence | null | undefined): string | undefined {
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
        { label: 'Ne zaman', value: formatDay(task.exam?.date ?? task.date, 'long'), detail: task.exam ? formatTimeSlot(task.exam.timeSlot) : undefined },
        ...(task.exam?.classroom ? [{ label: 'Nerede', value: task.exam.classroom }] : []),
      ]}
      rows={[
        ...(own ? [] : [{ label: 'Kişi', value: <EntityLink kind="person" id={task.assistant.id}>{task.assistant.name}</EntityLink> }]),
        ...(task.assignedBy ? [{ label: 'Atayan', value: <EntityLink kind="person" id={task.assignedBy.id}>{task.assignedBy.name}</EntityLink> }] : []),
        { label: 'Puan', value: formatPoints(task.points) },
        ...(task.rejectionReason ? [{ label: 'Ret sebebi', value: task.rejectionReason }] : []),
      ]}
      description={task.notes ?? undefined}
    />
  )
}

// The one rule for the Triage bar: the reader's own task that waits for their answer. Containers ask it before they
// reserve a footer, so a task nobody here can answer gets no empty band.
export function awaitsOwnAnswer(task: TaskRecordDto, viewerId: string | undefined): boolean {
  return !!viewerId && task.assistant.id === viewerId && task.status === 'assigned'
}

type Answer = { action: 'accept' | 'reject'; rejectionReason?: string }

// Accept or reject the reader's own task. Success is said after the server wrote it (spec invariant 11); no "Geri al"
// (decision 11). The mutation stays pending until the record has its new status, so an answered task never looks open.
export function useTaskAnswer(task: TaskRecordDto, onDone?: (answer: Answer) => void) {
  const { department } = usePortalContext()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: Answer) => apiFetch('/api/respond-task', { method: 'PUT', json: { taskId: task.id, ...input } }),
    onSuccess: (_data, input) => {
      notify(input.action === 'accept' ? `Kabul edildi, ${formatPoints(task.points)} eklendi.` : 'Görev reddedildi.')
      onDone?.(input)
      return invalidateFor(queryClient, 'taskResponded', department)
    },
  })
}

export const REJECT_REASON_LIMIT = 500

// The reason field, shared by the desktop dialog and the phone page.
export function RejectReasonField({ id, value, onChange, disabled, error, autoFocus, placeholder = 'Örneğin: aynı saatte dersim var.' }: { id: string; value: string; onChange: (value: string) => void; disabled?: boolean; error?: string; autoFocus?: boolean; placeholder?: string }) {
  const errorId = `${id}-error`
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-meta font-medium text-ink">Gerekçe</label>
      <Textarea
        id={id}
        rows={3}
        required
        maxLength={REJECT_REASON_LIMIT}
        value={value}
        disabled={disabled}
        autoFocus={autoFocus}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
      />
      {error && <p id={errorId} role="alert" className="text-meta text-status-rejected-ink">{error}</p>}
    </div>
  )
}

// The Triage bar: drawn only when awaitsOwnAnswer holds. The desktop asks the reason in a dialog (canvas M 11);
// the phone opens the reject page.
export function TaskTriage({ task, viewerId }: { task: TaskRecordDto; viewerId: string }) {
  const { user, department } = usePortalContext()
  const router = useRouter()
  const desktop = useDesktopPointer()
  const [rejecting, setRejecting] = useState(false)
  const [reason, setReason] = useState('')
  const answer = useTaskAnswer(task, () => { setRejecting(false); setReason('') })
  if (!awaitsOwnAnswer(task, viewerId)) return null

  const send = (input: Answer) => answer.mutateAsync(input).catch(() => undefined)
  const accepting = answer.isPending && answer.variables?.action === 'accept'
  const refusing = answer.isPending && answer.variables?.action === 'reject'
  const reject = () => {
    answer.reset()
    if (desktop) setRejecting(true)
    else router.push(taskRejectHref(task.id, user.role === 'dekan' ? department : undefined))
  }
  return (
    <>
      {answer.isError && !rejecting && <p role="alert" className="mb-2 text-meta text-status-rejected-ink">{answer.error.message}</p>}
      <ActionBar
        note={acceptNote(task.consequence)}
        secondary={{ label: 'Reddet', onClick: reject, disabled: answer.isPending }}
        primary={{ label: 'Kabul et', onClick: () => send({ action: 'accept' }), pending: accepting }}
      />
      <DecisionDialog
        open={rejecting}
        onOpenChange={(open) => { setRejecting(open); if (!open) setReason('') }}
        title="Neden reddediyorsunuz?"
        description="Gerekçeniz temsilciye gider, temsilci başka birini atar."
        actions={{ primary: { label: 'Reddet', onClick: () => send({ action: 'reject', rejectionReason: reason.trim() }), pending: refusing, disabled: !reason.trim() } }}
      >
        <RejectReasonField id="task-reject-reason" value={reason} onChange={setReason} disabled={refusing} error={answer.isError ? answer.error.message : undefined} />
      </DecisionDialog>
    </>
  )
}

// A manager deletes a task from its record, where they have read it (it left the list rows in D3). Approved points
// are taken back by the server; the dialog says so.
export function TaskDelete({ task, afterDelete }: { task: TaskRecordDto; afterDelete: () => void }) {
  const { department } = usePortalContext()
  const queryClient = useQueryClient()
  const [asking, setAsking] = useState(false)
  const remove = useMutation({
    mutationFn: () => apiFetch(`/api/delete-task?id=${encodeURIComponent(task.id)}`, { method: 'DELETE' }),
    onSuccess: async () => {
      notify('Görev silindi.')
      setAsking(false)
      afterDelete()
      await invalidateFor(queryClient, 'taskDeleted', department)
    },
    onError: () => setAsking(false),
  })
  return (
    <div className="mt-8 flex flex-col items-start gap-2">
      <Button type="button" variant="ghost" className="-ml-3 text-ink-muted" onClick={() => { remove.reset(); setAsking(true) }}>Görevi sil</Button>
      {remove.isError && <p role="alert" className="text-meta text-status-rejected-ink">{remove.error.message}</p>}
      <DecisionDialog
        open={asking}
        onOpenChange={setAsking}
        title="Bu görev kaydı silinsin mi?"
        description="Onaylanmış puan varsa geri alınır."
        actions={{ danger: true, primary: { label: 'Görevi sil', pending: remove.isPending, onClick: () => remove.mutateAsync().catch(() => undefined) } }}
      />
    </div>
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
  const queryClient = useQueryClient()
  const [rejecting, setRejecting] = useState(false)
  const [reason, setReason] = useState('')
  const review = useMutation({
    mutationFn: (action: 'approve' | 'reject') => apiFetch('/api/approve-task', { method: 'PUT', json: { taskId: task.id, action, ...(action === 'reject' ? { rejectionReason: reason.trim() } : {}) } }),
    onSuccess: (_data, action) => {
      notify(action === 'approve' ? `Onaylandı, ${formatPoints(task.points)} eklendi.` : 'Kayıt reddedildi.')
      setRejecting(false)
      setReason('')
      return invalidateFor(queryClient, 'taskApproved', department)
    },
  })
  if (!awaitsReview(task)) return null
  const send = (action: 'approve' | 'reject') => review.mutateAsync(action).catch(() => undefined)
  return (
    <>
      {review.isError && !rejecting && <p role="alert" className="mb-2 text-meta text-status-rejected-ink">{review.error.message}</p>}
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
