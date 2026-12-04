'use client'

import { useEffect, useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { ErrorBlock, ListSkeleton, RelatedTasks } from '@/components/design-system'
import { recordTasksHref, recordTasksOf, type RecordTasksView } from '@/components/entity/queue-address'
import { useRecordLinks, useRecordNavigationSession } from '@/components/entity/record-navigation-context'
import type { TaskRecordDto } from '@/features/tasks/components/task-record'
import { usePeriodTasks } from '@/features/tasks/queries/use-tasks'
import type { PeriodTaskQuery } from '@/features/tasks/types'
import { formatDay, formatPoints, nameWithGenitive, taskOrigin, type Status } from '@/lib/format'
import { recordHref } from '@/lib/record-links'

const PAGE_SIZE = 20
// The first view needs every similar task, so it asks for one large page.
const FIRST_VIEW_PAGE_SIZE = 50
const SEARCH_DELAY_MS = 300

// What the section asks for a notice and its view. The queue asks the same as soon as its list names the notice, so the
// request does not wait for the record (görsel inceleme 8).
export function noticeTasksQuery(notice: { id: string; assistant: { id: string } }, view: RecordTasksView): PeriodTaskQuery {
  return view.open
    ? { assistantId: notice.assistant.id, benzer: notice.id, page: view.page, pageSize: PAGE_SIZE, search: view.search || undefined }
    : { assistantId: notice.assistant.id, benzer: notice.id, pageSize: FIRST_VIEW_PAGE_SIZE }
}

// The notified person's tasks of the term inside the queue record, those like the notice first (E1 bilet 05), so a
// duplicate is seen before the decision. "Tümü" opens every task in place, in pages with a search (bilet 06); that view
// lives in the address and is replaced, never pushed, so Back from a task record brings it back as it was.
export function NoticePeriodTasks({ notice, department, linkDepartment }: { notice: TaskRecordDto; department: string; linkDepartment?: 'GMIM' | 'DUIM' }) {
  const recordLink = useRecordLinks()
  const navigation = useRecordNavigationSession()
  const router = useRouter()
  const pathname = usePathname()
  const search = useSearchParams().toString()
  const view = recordTasksOf(search)
  const period = usePeriodTasks(notice.department ?? department, noticeTasksQuery(notice, view))

  const show = (next: RecordTasksView) => {
    const to = recordTasksHref(pathname, search, notice.id, next)
    if (!navigation?.open(to, 'replace')) router.replace(to, { scroll: false })
  }
  // What is typed shows at once; the address (and the request) follows after a pause. Back or a link sets it anew.
  const [typed, setTyped] = useState(view.search)
  const [seen, setSeen] = useState(view.search)
  if (seen !== view.search) {
    setSeen(view.search)
    setTyped(view.search)
  }
  useEffect(() => {
    if (!view.open || typed === view.search) return
    const timer = setTimeout(() => show({ open: true, page: 1, search: typed }), SEARCH_DELAY_MS)
    return () => clearTimeout(timer)
  })

  if (period.isPending) return <ListSkeleton rows={3} />
  if (period.isError) return <ErrorBlock message="Kişinin görevleri alınamadı." onRetry={() => period.refetch()} />

  const name = nameWithGenitive(notice.assistant.name)
  const { items, total, totalPages, donemAcik } = period.data
  return (
    <RelatedTasks
      heading={donemAcik ? `${name} bu dönem görevleri` : `${name} son görevleri`}
      compared
      emptyText={donemAcik ? 'Bu dönem görev yok' : 'Son görev yok'}
      total={total}
      onExpand={() => show({ open: true, page: 1, search: '' })}
      expanded={view.open ? {
        search: typed,
        onSearch: setTyped,
        page: view.page,
        pageCount: totalPages,
        onPage: (page) => show({ ...view, page }),
        onCollapse: () => show({ open: false, page: 1, search: '' }),
      } : undefined}
      rows={items.map((task) => {
        const { href, ...linkProps } = recordLink(recordHref('task', task.id, linkDepartment), `period-task:${task.id}`)
        return {
          title: task.description,
          href,
          linkProps,
          // The day first: a narrow line is cut at its end, and the barem may go, the day may not.
          meta: `${formatDay(task.date, 'short')}, ${task.category?.name ?? 'Barem yok'}`,
          value: formatPoints(task.points),
          status: task.status as Status,
          perspective: 'manager',
          origin: taskOrigin(task.source),
          similar: task.benzer,
        }
      })}
    />
  )
}
