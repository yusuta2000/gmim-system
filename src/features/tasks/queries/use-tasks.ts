'use client'

import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { taskKeys } from '@/features/tasks/queries/task-keys'
import type { PeriodTaskListResponse, PeriodTaskQuery, TaskFilters, TaskListResponse } from '@/features/tasks/types'
import { apiFetch } from '@/lib/api-client'
import { FRESH } from '@/lib/query-freshness'

export async function fetchTasks(department: string, filters: TaskFilters): Promise<TaskListResponse> {
  const params = new URLSearchParams({
    department,
    page: String(filters.page),
    pageSize: String(filters.pageSize || 20),
  })
  if (filters.search) params.set('search', filters.search)
  if (filters.statuses?.length) params.set('status', filters.statuses.join(','))
  else if (filters.status) params.set('status', filters.status)
  if (filters.assistantId) params.set('assistantId', filters.assistantId)
  if (filters.categoryId) params.set('categoryId', filters.categoryId)
  if (filters.dateFrom) params.set('dateFrom', filters.dateFrom)
  if (filters.dateTo) params.set('dateTo', filters.dateTo)

  return apiFetch<TaskListResponse>(`/api/tasks?${params.toString()}`)
}

export function useTasks(department: string, filters: TaskFilters) {
  return useQuery({
    queryKey: taskKeys.list(department, filters),
    queryFn: () => fetchTasks(department, filters),
    placeholderData: keepPreviousData,
    staleTime: FRESH.short,
  })
}

// For a Dekan the server reads the department from the notice; the screen still sends the one it shows.
export async function fetchPeriodTasks(department: string, query: PeriodTaskQuery): Promise<PeriodTaskListResponse> {
  const params = new URLSearchParams({ donem: 'acik', department, assistantId: query.assistantId, page: String(query.page ?? 1), pageSize: String(query.pageSize ?? 50) })
  if (query.benzer) params.set('benzer', query.benzer)
  if (query.search) params.set('search', query.search)
  return apiFetch<PeriodTaskListResponse>(`/api/tasks?${params.toString()}`)
}

export function usePeriodTasks(department: string, query: PeriodTaskQuery, enabled = true) {
  return useQuery({
    queryKey: taskKeys.period(department, query),
    enabled,
    queryFn: () => fetchPeriodTasks(department, query),
    // A new page or search of the same notice keeps the rows on screen until it lands; another notice never shows these.
    placeholderData: (previous, previousQuery) => {
      const before = previousQuery?.queryKey.at(-1) as PeriodTaskQuery | undefined
      return before?.assistantId === query.assistantId && before?.benzer === query.benzer ? previous : undefined
    },
    staleTime: FRESH.short,
  })
}
