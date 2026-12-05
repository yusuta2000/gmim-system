'use client'

import { useEffect, useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { ErrorBlock, ListSkeleton, RelatedTasks } from '@/components/design-system'
import { recordTasksHref, recordTasksOf, type RecordTasksView } from '@/components/entity/queue-address'
import { useRecordLinks, useRecordNavigationSession } from '@/components/entity/record-navigation-context'
import { usePeriodTasks } from '@/features/tasks/queries/use-tasks'
import type { PeriodTaskQuery } from '@/features/tasks/types'
import { formatDay, formatPoints, nameWithGenitive, taskOrigin, type Status } from '@/lib/format'
import { recordHref } from '@/lib/record-links'

const PAGE_SIZE = 20
// The first view needs every similar task, so it asks for one large page.
const FIRST_VIEW_PAGE_SIZE = 50
const SEARCH_DELAY_MS = 300
// The source of a Yurtdışı Telafisi row (server/absence-compensation.ts; that module reads the database, so not imported).
const ABSENCE_SOURCE = 'absence_compensation'

// Whose tasks the section lists: a notice's person (Onaylar, bildirim kipi: the tasks like the notice first) or a person
// in their own record (kişi kipi, E3: every task of the period).
export type PeriodTasksSubject =
  | { kind: 'notice'; id: string; person: { id: string; name: string } }
  | { kind: 'person'; person: { id: string; name: string } }

// What the section asks for a subject and its view. The queue asks the same as soon as its list names the notice, so the
// request does not wait for the record (görsel inceleme 8).
export function periodTasksQuery(subject: PeriodTasksSubject, view: RecordTasksView): PeriodTaskQuery {
  const benzer = subject.kind === 'notice' ? { benzer: subject.id } : {}
  return view.open
    ? { assistantId: subject.person.id, ...benzer, page: view.page, pageSize: PAGE_SIZE, search: view.search || undefined }
    : { assistantId: subject.person.id, ...benzer, pageSize: FIRST_VIEW_PAGE_SIZE }
}

// A person's tasks of the period beside a record (E1 bilet 05–06, E3 bilet 04). "Tümü" opens every task in place, in pages
// with a search; that view lives in the address and is replaced, never pushed, so Back from a task record brings it back
// as it was. A task row is a step to the task's record, whose way back names this record.
export function PeriodTasks({ subject, department, linkDepartment, level }: { subject: PeriodTasksSubject; department: string; linkDepartment?: 'GMIM' | 'DUIM'; level?: 2 | 3 }) {
  const recordLink = useRecordLinks()
  const navigation = useRecordNavigationSession()
  const router = useRouter()
  const pathname = usePathname()
  const search = useSearchParams().toString()
  const view = recordTasksOf(search)
  const period = usePeriodTasks(department, periodTasksQuery(subject, view))
  const notice = subject.kind === 'notice' ? subject.id : null

  const show = (next: RecordTasksView) => {
    const to = recordTasksHref(pathname, search, notice, next)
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

  const { items, total, totalPages, donemAcik, onayliSayi } = period.data
  const name = nameWithGenitive(subject.person.name)
  const heading = notice
    ? (donemAcik ? `${name} bu dönem görevleri` : `${name} son görevleri`)
    : (donemAcik ? 'Bu dönemin görevleri' : 'Görevler (tüm kayıtlar)')
  return (
    <RelatedTasks
      heading={heading}
      level={level}
      compared={!!notice}
      // The Görevlendirme sırası's own count, said in its words (E2: approved, Yurtdışı Telafisi left out).
      summary={notice ? undefined : `${onayliSayi} onaylı görev`}
      emptyText={donemAcik ? 'Bu dönem görev yok' : notice ? 'Son görev yok' : 'Görev yok'}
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
          // The day first: a narrow line is cut at its end, and the barem may go, the day may not. A Yurtdışı Telafisi
          // says so in place of the barem: it is not a task done and is not in the count.
          meta: `${formatDay(task.date, 'short')}, ${task.source === ABSENCE_SOURCE ? 'Yurtdışı Telafisi' : task.category?.name ?? 'Barem yok'}`,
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
