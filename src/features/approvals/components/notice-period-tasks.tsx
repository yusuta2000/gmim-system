'use client'

import { ErrorBlock, ListSkeleton, RelatedTasks } from '@/components/design-system'
import { useRecordLinks } from '@/components/entity/record-navigation-context'
import type { TaskRecordDto } from '@/features/tasks/components/task-record'
import { usePeriodTasks } from '@/features/tasks/queries/use-tasks'
import { formatDay, formatPoints, nameWithGenitive, taskOrigin, type Status } from '@/lib/format'
import { recordHref } from '@/lib/record-links'

// The notified person's tasks of the term inside the queue record, those like the notice first (E1 bilet 05), so a
// duplicate is seen before the decision. The department is the record's own; a Dekan's link keeps it in the address.
export function NoticePeriodTasks({ notice, department, linkDepartment }: { notice: TaskRecordDto; department: string; linkDepartment?: 'GMIM' | 'DUIM' }) {
  const recordLink = useRecordLinks()
  const period = usePeriodTasks(notice.department ?? department, { assistantId: notice.assistant.id, benzer: notice.id })
  if (period.isPending) return <ListSkeleton rows={3} />
  if (period.isError) return <ErrorBlock message="Kişinin görevleri alınamadı." onRetry={() => period.refetch()} />

  const name = nameWithGenitive(notice.assistant.name)
  const { items, total, donemAcik } = period.data
  return (
    <RelatedTasks
      heading={donemAcik ? `${name} bu dönem görevleri` : `${name} son görevleri`}
      compared
      emptyText={donemAcik ? 'Bu dönem görev yok' : 'Son 30 günde görev yok'}
      total={total}
      rows={items.map((task) => {
        const { href, ...linkProps } = recordLink(recordHref('task', task.id, linkDepartment), `period-task:${task.id}`)
        return {
          title: task.description,
          href,
          linkProps,
          meta: `${task.category?.name ?? 'Barem yok'}, ${formatDay(task.date, 'short')}`,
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
