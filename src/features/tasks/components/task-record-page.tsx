'use client'

import { Suspense, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { ErrorBlock, RecordMissing, RecordSkeleton } from '@/components/design-system'
import { usePortalContext } from '@/components/app-shell/portal-context'
import { ownScreenHref } from '@/components/entity/record-opening'
import { RecordNavigation, useScreenOpening } from '@/components/entity/record-navigation'
import { useRecordNavigationSession, useRecordReturn, useRecordSourceLabel } from '@/components/entity/record-navigation-context'
import { awaitsOwnAnswer, awaitsReview, fetchTaskRecord, TaskDelete, TaskRecordBody, TaskReview, TaskTriage } from '@/features/tasks/components/task-record'
import { TasksScreen } from '@/features/tasks/components/tasks-screen'
import { taskKeys } from '@/features/tasks/queries/task-keys'
import { ApiError } from '@/lib/api-client'
import { FRESH } from '@/lib/query-freshness'
import { linkDepartment, recordHref } from '@/lib/record-links'

// The task's own address (ADR-0006 item 4). Görevler is a list screen: its record is the whole page at every width,
// under the list's menu, back to the list or the record the person came from (ADR-0029 madde 2).
export function TaskRecord({ id }: { id: string }) {
  const { user, department } = usePortalContext()
  const router = useRouter()
  const navigation = useRecordNavigationSession()
  const returnTo = useRecordReturn()
  const recordDepartment = linkDepartment(user, department)
  const record = useQuery({ queryKey: taskKeys.record(id), queryFn: () => fetchTaskRecord(id), staleTime: FRESH.short })
  // A person opened from this task offers the way back by the task's name (ADR-0028, gezinme modeli §3).
  useRecordSourceLabel(record.data?.description)

  // An old exam notification links with the exam id; the API answers with the reader's own task.
  const resolvedId = record.data?.id
  const replaceAddress = navigation?.replaceAddress
  useEffect(() => {
    if (resolvedId && resolvedId !== id) {
      const href = recordHref('task', resolvedId, recordDepartment)
      if (!replaceAddress?.(href)) router.replace(href)
    }
  }, [id, resolvedId, recordDepartment, replaceAddress, router])

  const listHref = ownScreenHref('task', user.role, recordDepartment)
  const opening = useScreenOpening()
  const close = navigation ? () => navigation.close(listHref) : undefined
  const footer = !record.isSuccess ? null : awaitsOwnAnswer(record.data, user.id)
    ? <TaskTriage task={record.data} viewerId={user.id} />
    : user.role !== 'user' && awaitsReview(record.data) ? <TaskReview task={record.data} /> : null

  function renderBody(headingLevel: 1 | 2) {
    if (record.isPending) return <RecordSkeleton />
    if (record.isError) {
      const Heading = headingLevel === 2 ? 'h2' : 'h1'
      const missing = record.error instanceof ApiError && (record.error.status === 404 || record.error.status === 403)
      if (missing) return <RecordMissing noun="Görev" backHref={returnTo?.href ?? listHref} backLabel={returnTo?.label ?? 'Görevlere dön'} headingLevel={headingLevel} onBack={close} />
      return (
        <div className="flex flex-col gap-2">
          <Heading className="text-focus-title">Görev alınamadı</Heading>
          <ErrorBlock message="Bağlantınızı kontrol edip yeniden deneyin." onRetry={() => record.refetch()} />
        </div>
      )
    }
    return (
      <>
        <TaskRecordBody task={record.data} viewerId={user.id} headingLevel={headingLevel} />
        {user.role !== 'user' && <TaskDelete task={record.data} afterDelete={close ?? (() => router.push(listHref, { scroll: false }))} />}
      </>
    )
  }

  return (
    <RecordNavigation
      list={<Suspense><TasksScreen /></Suspense>}
      backHref={listHref}
      backLabel="Görevler"
      tracked
      opening={opening}
      title={record.data?.description}
      recordKey={`${id}:${record.data ? 'ready' : 'loading'}`}
      returnFocusHref={recordHref('task', id, recordDepartment)}
      footer={footer}
    >
      {renderBody}
    </RecordNavigation>
  )
}
