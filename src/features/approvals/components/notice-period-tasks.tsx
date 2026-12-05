'use client'

import { PeriodTasks, periodTasksQuery } from '@/features/tasks/components/period-tasks'
import type { RecordTasksView } from '@/components/entity/queue-address'
import type { TaskRecordDto } from '@/features/tasks/components/task-record'

// What the queue asks for a notice and its view, before the record has arrived (görsel inceleme 8).
export function noticeTasksQuery(notice: { id: string; assistant: { id: string; name?: string } }, view: RecordTasksView) {
  return periodTasksQuery({ kind: 'notice', id: notice.id, person: { id: notice.assistant.id, name: notice.assistant.name ?? '' } }, view)
}

// The notified person's tasks of the term inside the queue record, those like the notice first (E1 bilet 05), so a
// duplicate is seen before the decision. The same part as a person's record (E3, kişi kipi).
export function NoticePeriodTasks({ notice, department, linkDepartment }: { notice: TaskRecordDto; department: string; linkDepartment?: 'GMIM' | 'DUIM' }) {
  return <PeriodTasks subject={{ kind: 'notice', id: notice.id, person: notice.assistant }} department={notice.department ?? department} linkDepartment={linkDepartment} />
}
