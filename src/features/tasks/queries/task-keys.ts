import type { PeriodTaskQuery, TaskFilters } from '@/features/tasks/types'

export const taskKeys = {
  all: ['tasks'] as const,
  lists: () => [...taskKeys.all, 'list'] as const,
  department: (department: string) => [...taskKeys.lists(), department] as const,
  list: (department: string, filters: TaskFilters) => [...taskKeys.department(department), filters] as const,
  // A person's tasks of the term beside a notice (E1); under the department, so a decision there refreshes it.
  period: (department: string, query: PeriodTaskQuery) => [...taskKeys.department(department), 'period', query] as const,
  records: () => [...taskKeys.all, 'record'] as const,
  record: (id: string) => [...taskKeys.records(), id] as const,
}
