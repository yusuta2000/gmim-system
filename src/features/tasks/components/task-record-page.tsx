'use client'

import { Suspense, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { ErrorBlock, RecordSkeleton } from '@/components/design-system'
import { portalHref, usePortalContext } from '@/components/app-shell/portal-context'
import { RecordNavigation } from '@/components/entity/record-navigation'
import { awaitsOwnAnswer, awaitsReview, fetchTaskRecord, TaskDelete, TaskRecordBody, TaskReview, TaskTriage } from '@/features/tasks/components/task-record'
import { TasksScreen } from '@/features/tasks/components/tasks-screen'
import { taskKeys } from '@/features/tasks/queries/task-keys'
import { ApiError } from '@/lib/api-client'
import { FRESH } from '@/lib/query-freshness'
import { recordHref } from '@/lib/record-links'

// The task's own address (ADR-0006 item 4). Desktop mouse: the task list with the record in the panel beside it.
// Phone and tablet: the record is the whole page, back to the list the person came from.
export function TaskRecord({ id }: { id: string }) {
  const { user, department } = usePortalContext()
  const router = useRouter()
  const recordDepartment = user.role === 'dekan' ? department : undefined
  const record = useQuery({ queryKey: taskKeys.record(id), queryFn: () => fetchTaskRecord(id), staleTime: FRESH.short })

  // An old exam notification links with the exam id; the API answers with the reader's own task.
  const resolvedId = record.data?.id
  useEffect(() => {
    if (resolvedId && resolvedId !== id) router.replace(recordHref('task', resolvedId, recordDepartment))
  }, [id, resolvedId, recordDepartment, router])

  const listHref = portalHref('/tasks', user, department)
  const footer = !record.isSuccess ? null : awaitsOwnAnswer(record.data, user.id)
    ? <TaskTriage task={record.data} viewerId={user.id} />
    : user.role !== 'user' && awaitsReview(record.data) ? <TaskReview task={record.data} /> : null

  function renderBody(headingLevel: 1 | 2) {
    if (record.isPending) return <RecordSkeleton />
    if (record.isError) {
      const Heading = headingLevel === 2 ? 'h2' : 'h1'
      const missing = record.error instanceof ApiError && (record.error.status === 404 || record.error.status === 403)
      return (
        <div className="flex flex-col gap-2">
          <Heading className="text-focus-title text-ink">{missing ? 'Görev bulunamadı' : 'Görev yüklenemedi'}</Heading>
          {missing
            ? <p className="text-body text-ink-muted">Bu görev silinmiş ya da size ait değil.</p>
            : <ErrorBlock message="Bağlantınızı kontrol edip yeniden deneyin." onRetry={() => record.refetch()} />}
        </div>
      )
    }
    return (
      <>
        <TaskRecordBody task={record.data} viewerId={user.id} headingLevel={headingLevel} />
        {user.role !== 'user' && <TaskDelete task={record.data} afterDelete={() => router.push(listHref, { scroll: false })} />}
      </>
    )
  }

  return (
    <RecordNavigation
      list={<Suspense><TasksScreen /></Suspense>}
      backHref={listHref}
      backLabel="Görevler"
      returnToPrevious
      title={record.data?.description}
      recordKey={`${id}:${record.data ? 'ready' : 'loading'}`}
      returnFocusHref={recordHref('task', id, recordDepartment)}
      footer={footer}
    >
      {renderBody}
    </RecordNavigation>
  )
}
