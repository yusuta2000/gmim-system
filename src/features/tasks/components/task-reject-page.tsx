'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { ActionBar, ErrorBlock, RecordContainer, RecordSkeleton, useDesktopPointer } from '@/components/design-system'
import { usePortalContext } from '@/components/app-shell/portal-context'
import { useRecordNavigationSession, useRecordReturn } from '@/components/entity/record-navigation-context'
import { awaitsOwnAnswer, fetchTaskRecord, RejectReasonField, useTaskAnswer, type TaskRecordDto } from '@/features/tasks/components/task-record'
import { taskKeys } from '@/features/tasks/queries/task-keys'
import { FRESH } from '@/lib/query-freshness'
import { linkDepartment, recordHref } from '@/lib/record-links'

// The phone's reject step (D2b, canvas T 04): a page of its own, so the keyboard never covers the reason.
// After the server confirms, back to the record, which then reads "Reddettiniz" with the reason (canvas T 05).
export function TaskRejectPage({ id }: { id: string }) {
  const { user, department } = usePortalContext()
  const router = useRouter()
  const ready = useDesktopPointer() !== null
  const record = useQuery({ queryKey: taskKeys.record(id), queryFn: () => fetchTaskRecord(id), staleTime: FRESH.short })
  const recordLink = recordHref('task', record.data?.id ?? id, linkDepartment(user, department))
  const answerable = record.data ? awaitsOwnAnswer(record.data, user.id) : null
  const navigation = useRecordNavigationSession()
  // Back to the record by history when Reddet opened this page (ADR-0029 madde 4), so the record keeps its place. Reddet
  // is a command (madde 5): the way back names where it was pressed (the task open in the Gelen kutusu, say), or "Görev".
  const back = () => navigation?.close(recordLink)
  const source = useRecordReturn()
  const way = { href: source?.href ?? recordLink, label: source?.label ?? 'Görev' }
  // Once sent, the record refetches as rejected; the redirect below must not race the one after sending.
  const sent = useRef(false)

  // Only the reader's own waiting task can be rejected here; anything else goes to its record.
  useEffect(() => {
    if (answerable === false && !sent.current) router.replace(recordLink)
  }, [answerable, recordLink, router])

  // The record page reads the browser on its first draw (how it was opened); the server draws a placeholder, as on the record.
  if (!ready) return <div data-part="record-placeholder" aria-busy="true" className="min-h-[50dvh]" />
  if (record.data && answerable) {
    return <RejectStep task={record.data} own={record.data.assistant.id === user.id} way={way} onBack={back} onSent={() => { sent.current = true; back() }} />
  }
  return (
    <RecordContainer mode="page" backHref={way.href} backLabel={way.label} onClose={back}>
      {record.isError
        ? <ErrorBlock message="Görev alınamadı. Bağlantınızı kontrol edip yeniden deneyin." onRetry={() => record.refetch()} />
        : <RecordSkeleton />}
    </RecordContainer>
  )
}

function RejectStep({ task, own, way, onBack, onSent }: { task: TaskRecordDto; own: boolean; way: { href: string; label: string }; onBack: () => void; onSent: () => void }) {
  const [reason, setReason] = useState('')
  const answer = useTaskAnswer(task, onSent)
  const send = () => answer.mutateAsync({ action: 'reject', rejectionReason: reason.trim() }).catch(() => undefined)
  return (
    <RecordContainer
      mode="page"
      backHref={way.href}
      backLabel={way.label}
      onClose={onBack}
      footer={(
        <ActionBar
          secondary={{ label: 'Vazgeç', onClick: onBack, disabled: answer.isPending }}
          primary={{ label: 'Reddet', onClick: send, pending: answer.isPending, disabled: !reason.trim() }}
        />
      )}
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-focus-title">{own ? 'Neden reddediyorsunuz?' : 'Neden reddediliyor?'}</h1>
          <p className="text-body text-ink-muted wrap-anywhere">{task.description}</p>
          <p className="text-meta">{own ? 'Gerekçeniz temsilciye gider, temsilci başka birini atar.' : `Gerekçe bildirim olarak şu kişiye gider: ${task.assistant.name}.`}</p>
        </div>
        <RejectReasonField id="task-reject-reason" value={reason} onChange={setReason} disabled={answer.isPending} error={answer.isError ? answer.error.message : undefined} autoFocus />
      </div>
    </RecordContainer>
  )
}
