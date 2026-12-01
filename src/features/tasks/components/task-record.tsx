'use client'

import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ActionBar, DecisionDialog, notify, RecordGrid } from '@/components/design-system'
import { Textarea } from '@/components/ui/textarea'
import { usePortalContext } from '@/components/app-shell/portal-context'
import { EntityLink } from '@/components/entity/entity-link'
import type { TaskStatus } from '@/features/tasks/types'
import { apiFetch } from '@/lib/api-client'
import { formatDay, formatPoints, formatTimeSlot, taskOrigin } from '@/lib/format'
import { invalidateFor } from '@/lib/query-invalidation'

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

// The Triage bar: drawn only when awaitsOwnAnswer holds. Success is said after the server
// wrote it (spec invariant 11); no "Geri al" (decision 11).
export function TaskTriage({ task, viewerId }: { task: TaskRecordDto; viewerId: string }) {
  const { department } = usePortalContext()
  const queryClient = useQueryClient()
  const [rejecting, setRejecting] = useState(false)
  const [reason, setReason] = useState('')
  const answer = useMutation({
    mutationFn: (input: { action: 'accept' | 'reject'; rejectionReason?: string }) =>
      apiFetch('/api/respond-task', { method: 'PUT', json: { taskId: task.id, ...input } }),
    onSuccess: (_data, input) => {
      notify(input.action === 'accept' ? `Kabul edildi, ${formatPoints(task.points)} eklendi.` : 'Görev reddedildi.')
      setRejecting(false)
      setReason('')
      // The bar stays "Gönderiliyor" until the record has its new status, so the answered task never looks open again.
      return invalidateFor(queryClient, 'taskResponded', department)
    },
  })
  if (!awaitsOwnAnswer(task, viewerId)) return null

  const send = (input: { action: 'accept' | 'reject'; rejectionReason?: string }) => answer.mutateAsync(input).catch(() => undefined)
  const accepting = answer.isPending && answer.variables?.action === 'accept'
  const refusing = answer.isPending && answer.variables?.action === 'reject'
  return (
    <>
      {answer.isError && !rejecting && <p role="alert" className="mb-2 text-meta text-status-rejected-ink">{answer.error.message}</p>}
      <ActionBar
        secondary={{ label: 'Reddet', onClick: () => { answer.reset(); setRejecting(true) }, disabled: answer.isPending }}
        primary={{ label: 'Kabul et', onClick: () => send({ action: 'accept' }), pending: accepting }}
      />
      <DecisionDialog
        open={rejecting}
        onOpenChange={(open) => { setRejecting(open); if (!open) setReason('') }}
        title="Neden reddediyorsunuz?"
        description="Gerekçeniz temsilciye gider, temsilci başka birini atar."
        actions={{ primary: { label: 'Reddet', onClick: () => send({ action: 'reject', rejectionReason: reason.trim() }), pending: refusing, disabled: !reason.trim() } }}
      >
        <div className="flex flex-col gap-2">
          <label htmlFor="task-reject-reason" className="text-meta font-medium text-ink">Gerekçe</label>
          <Textarea
            id="task-reject-reason"
            rows={3}
            maxLength={500}
            value={reason}
            disabled={refusing}
            onChange={(event) => setReason(event.target.value)}
            placeholder="Örneğin: aynı saatte dersim var."
            aria-invalid={answer.isError || undefined}
            aria-describedby={answer.isError ? 'task-reject-error' : undefined}
          />
          {answer.isError && <p id="task-reject-error" role="alert" className="text-meta text-status-rejected-ink">{answer.error.message}</p>}
        </div>
      </DecisionDialog>
    </>
  )
}
