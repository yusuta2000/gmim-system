'use client'

import { Fragment, useEffect, useState, type ReactNode } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ChevronLeft } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import { portalHref, usePortalContext } from '@/components/app-shell/portal-context'
import { EntityLink } from '@/components/entity/entity-link'
import { taskKeys } from '@/features/tasks/queries/task-keys'
import { invalidateFor } from '@/lib/query-invalidation'
import type { TaskStatus } from '@/features/tasks/types'
import { recordHref } from '@/lib/record-links'
import { cn } from '@/lib/utils'
import { ApiError, apiFetch } from '@/lib/api-client'
import { FRESH } from '@/lib/query-freshness'

// The task record (brief §9.3): one grid, one left edge, "Ne zaman / Nerede" carried by size and weight.
// D2a redraws it with the design-system parts; the anatomy and order stay.
export type TaskRecordDto = {
  id: string
  description: string
  status: TaskStatus
  points: number
  date: string
  hoursWorked: string | null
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

const longDate = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', weekday: 'long', timeZone: 'UTC' })

function timeRange(slot: string) {
  const match = slot.match(/^(\d{1,2}[:.]\d{2})\s*[-–]\s*(\d{1,2}[:.]\d{2})$/)
  return match ? `${match[1]} ile ${match[2]} arası` : slot
}

const statusText: Record<TaskStatus, { label: string; className: string }> = {
  pending: { label: 'Onay bekliyor', className: 'text-text-secondary' },
  assigned: { label: 'Yanıt bekliyor', className: 'text-text-secondary' },
  approved: { label: 'Onaylandı', className: 'font-medium text-success-foreground' },
  rejected: { label: 'Reddedildi', className: 'font-medium text-destructive-foreground' },
}

const meta = 'text-sm text-text-secondary lg:text-[13px]'
const body = 'text-base lg:text-sm'
const keyValue = 'text-[17px] font-semibold lg:text-[15px]'

export function TaskRecord({ id }: { id: string }) {
  const { user, department } = usePortalContext()
  const router = useRouter()
  const queryClient = useQueryClient()
  const recordDepartment = user.role === 'dekan' ? department : undefined
  const record = useQuery({ queryKey: taskKeys.record(id), queryFn: () => fetchTaskRecord(id), staleTime: FRESH.short })
  const [rejectOpen, setRejectOpen] = useState(false)
  const [reason, setReason] = useState('')

  // An old exam notification links with the exam id; the API answers with the reader's own task.
  const resolvedId = record.data?.id
  useEffect(() => {
    if (resolvedId && resolvedId !== id) router.replace(recordHref('task', resolvedId, recordDepartment))
  }, [id, resolvedId, recordDepartment, router])

  const answer = useMutation({
    mutationFn: (input: { action: 'accept' | 'reject'; rejectionReason?: string }) =>
      apiFetch('/api/respond-task', { method: 'PUT', json: { taskId: record.data!.id, ...input } }),
    onSuccess: (_data, input) => {
      // Success is said only now, after the server wrote it (spec invariant 11).
      toast.success(input.action === 'accept' ? `Kabul edildi, ${record.data!.points} puan eklendi.` : 'Görev reddedildi.')
      setRejectOpen(false)
      setReason('')
      return invalidateFor(queryClient, 'taskResponded', department)
    },
  })

  const back = <Link href={portalHref('/tasks', user, department)} className="inline-flex min-h-11 items-center gap-1 text-base font-medium text-primary lg:min-h-8 lg:text-sm"><ChevronLeft aria-hidden="true" className="-ml-1 size-5" />Görevler</Link>

  if (record.isPending) {
    return <div className="mx-auto max-w-xl" aria-busy="true">{back}<Skeleton className="mt-2 h-7 w-4/5" /><Skeleton className="mt-6 h-40 w-full" /></div>
  }

  if (record.isError) {
    const missing = record.error instanceof ApiError && (record.error.status === 404 || record.error.status === 403)
    return (
      <div className="mx-auto max-w-xl">
        {back}
        <h1 className="mt-2 text-xl font-semibold">{missing ? 'Görev bulunamadı' : 'Görev yüklenemedi'}</h1>
        <p className={cn('mt-2', body, 'text-text-secondary')}>{missing ? 'Bu görev silinmiş ya da size ait değil.' : 'Bağlantınızı kontrol edip yeniden deneyin.'}</p>
        {missing ? null : <Button className="mt-4" variant="outline" onClick={() => record.refetch()}>Yeniden dene</Button>}
      </div>
    )
  }

  const task = record.data
  const own = task.assistant.id === user.id
  const waiting = own && task.status === 'assigned'
  const when = task.exam?.date ?? task.date
  const status = statusText[task.status]
  // Below the key rows, after an extra 20 px (no line): who, points, notes.
  const rows: Array<[string, ReactNode] | null> = [
    own ? null : ['Kişi', <EntityLink key="person" kind="person" id={task.assistant.id}>{task.assistant.name}</EntityLink>],
    task.assignedBy ? ['Atayan', <EntityLink key="assigner" kind="person" id={task.assignedBy.id}>{task.assignedBy.name}</EntityLink>] : null,
    ['Puan', `${task.points} puan`],
    task.notes ? ['Açıklama', task.notes] : null,
    task.rejectionReason ? ['Ret sebebi', task.rejectionReason] : null,
  ]
  const details = rows.filter((row): row is [string, ReactNode] => row !== null)

  return (
    <article className="mx-auto max-w-xl">
      {back}
      <h1 className="mt-2 line-clamp-3 text-xl font-semibold leading-snug" title={task.description}>{task.description}</h1>
      <p className={cn('mt-2 flex flex-wrap items-center gap-x-2 gap-y-1', meta)}>
        {waiting
          ? <span data-tag="assigned" className="rounded px-1.5 py-0.5 text-sm font-medium bg-info-muted text-info-foreground lg:text-[13px]">Yanıtınızı bekliyor</span>
          : <span data-status={task.status} className={status.className}>{status.label}</span>}
        {task.category ? <span>{task.category.name}</span> : null}
      </p>

      <dl className="mt-6 grid grid-cols-[96px_minmax(0,1fr)] gap-x-3 gap-y-3 lg:grid-cols-[112px_minmax(0,1fr)]">
        <dt className={cn(meta, 'pt-0.5')}>Ne zaman</dt>
        <dd className="min-w-0"><span className={cn('block', keyValue)}>{longDate.format(new Date(when))}</span>{task.exam ? <span className={cn('block', meta)}>{timeRange(task.exam.timeSlot)}</span> : null}</dd>
        {task.exam?.classroom ? <><dt className={cn(meta, 'pt-0.5')}>Nerede</dt><dd className={cn('min-w-0', keyValue)}>{task.exam.classroom}</dd></> : null}
        {details.map(([label, value], index) => (
          <Fragment key={label}>
            <dt className={cn(meta, index === 0 && 'mt-5')}>{label}</dt>
            <dd className={cn('min-w-0 whitespace-pre-line', body, index === 0 && 'mt-5')}>{value}</dd>
          </Fragment>
        ))}
      </dl>

      {waiting ? (
        <div className="mt-6">
          {answer.isError && !rejectOpen ? <p role="alert" className="mb-3 text-sm text-destructive-foreground">{answer.error.message}</p> : null}
          <div className="grid grid-cols-2 gap-3 lg:flex lg:justify-start">
            <Button variant="outline" disabled={answer.isPending} onClick={() => { answer.reset(); setRejectOpen(true) }}>Reddet</Button>
            <Button disabled={answer.isPending} onClick={() => answer.mutate({ action: 'accept' })}>{answer.isPending && answer.variables?.action === 'accept' ? 'Gönderiliyor' : 'Kabul et'}</Button>
          </div>
        </div>
      ) : null}

      <Dialog open={rejectOpen} onOpenChange={(open) => { if (!answer.isPending) { setRejectOpen(open); if (!open) setReason('') } }}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Görevi reddet</DialogTitle><DialogDescription>Neden kabul edemediğinizi yazın. Temsilci bu açıklamayı görür.</DialogDescription></DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="task-record-reason">Ret sebebi</Label>
            <Textarea id="task-record-reason" value={reason} onChange={(event) => setReason(event.target.value)} maxLength={500} aria-invalid={answer.isError || undefined} aria-describedby={answer.isError ? 'task-record-reason-error' : undefined} />
            {answer.isError ? <p id="task-record-reason-error" role="alert" className="text-sm text-destructive-foreground">{answer.error.message}</p> : null}
          </div>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="outline" disabled={answer.isPending} onClick={() => { setRejectOpen(false); setReason('') }}>Vazgeç</Button>
            <Button variant="destructive" disabled={answer.isPending || !reason.trim()} onClick={() => answer.mutate({ action: 'reject', rejectionReason: reason.trim() })}>{answer.isPending ? 'Gönderiliyor' : 'Görevi reddet'}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </article>
  )
}
