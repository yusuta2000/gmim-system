'use client'

import { Suspense, useEffect } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { ErrorBlock, RecordContainer, RecordSkeleton, useDesktopPointer } from '@/components/design-system'
import { cameFrom } from '@/components/app-shell/previous-path'
import { portalHref, usePortalContext } from '@/components/app-shell/portal-context'
import { getNavigationItems, isCurrentPath } from '@/components/navigation/nav-config'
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
  const pathname = usePathname()
  const desktop = useDesktopPointer()
  const recordDepartment = user.role === 'dekan' ? department : undefined
  const record = useQuery({ queryKey: taskKeys.record(id), queryFn: () => fetchTaskRecord(id), staleTime: FRESH.short })

  // An old exam notification links with the exam id; the API answers with the reader's own task.
  const resolvedId = record.data?.id
  useEffect(() => {
    if (resolvedId && resolvedId !== id) router.replace(recordHref('task', resolvedId, recordDepartment))
  }, [id, resolvedId, recordDepartment, router])

  const listHref = portalHref('/tasks', user, department)
  if (desktop === null) return <div data-part="record-placeholder" aria-busy="true" className="min-h-[50dvh]" />

  const headingLevel = desktop ? 2 : 1
  const Heading = desktop ? 'h2' : 'h1'
  let body: React.ReactNode
  let footer: React.ReactNode = null
  if (record.isPending) {
    body = <RecordSkeleton />
  } else if (record.isError) {
    const missing = record.error instanceof ApiError && (record.error.status === 404 || record.error.status === 403)
    body = (
      <div className="flex flex-col gap-2">
        <Heading className="text-focus-title text-ink">{missing ? 'Görev bulunamadı' : 'Görev yüklenemedi'}</Heading>
        {missing
          ? <p className="text-body text-ink-muted">Bu görev silinmiş ya da size ait değil.</p>
          : <ErrorBlock message="Bağlantınızı kontrol edip yeniden deneyin." onRetry={() => record.refetch()} />}
      </div>
    )
  } else {
    body = (
      <>
        <TaskRecordBody task={record.data} viewerId={user.id} headingLevel={headingLevel} />
        {user.role !== 'user' && <TaskDelete task={record.data} afterDelete={() => router.push(listHref, { scroll: false })} />}
      </>
    )
    footer = awaitsOwnAnswer(record.data, user.id)
      ? <TaskTriage task={record.data} viewerId={user.id} />
      : user.role !== 'user' && awaitsReview(record.data) ? <TaskReview task={record.data} /> : null
  }

  if (desktop) {
    const rowHref = recordHref('task', id, recordDepartment)
    return (
      <>
        <Suspense><TasksScreen /></Suspense>
        <RecordContainer
          mode="panel"
          title={record.data?.description}
          recordKey={`${id}:${record.data ? 'ready' : 'loading'}`}
          onClose={() => router.push(listHref, { scroll: false })}
          returnFocus={() => document.querySelector<HTMLAnchorElement>(`main [data-part="row"] a[href="${rowHref}"]`)}
          footer={footer}
        >
          {body}
        </RecordContainer>
      </>
    )
  }

  // Back goes to the list the person came from (the inbox for a job opened there), else to Görevler.
  const from = cameFrom(pathname)
  const list = from ? getNavigationItems(user).find((item) => isCurrentPath(from.split('?')[0], item.href)) : undefined
  return (
    <RecordContainer mode="page" backHref={list && from ? from : listHref} backLabel={list?.label ?? 'Görevler'} footer={footer}>
      {body}
    </RecordContainer>
  )
}
