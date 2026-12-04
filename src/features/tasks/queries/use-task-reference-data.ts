'use client'

import { useQuery } from '@tanstack/react-query'
import { categoryKeys } from '@/features/management/categories/category-keys'
import { peopleKeys } from '@/features/people/queries/people-keys'
import { apiFetch } from '@/lib/api-client'
import { FRESH } from '@/lib/query-freshness'

export type TaskAssistantOption = { id: string; name: string; isActive: boolean; role: string }
export type TaskCategoryOption = { id: string; name: string; points: number; isActive: boolean }

// Name list only (K18): the full /api/assistants payload carries each person's tasks and duties, which a picker never reads.
export function fetchPeopleOptions(department: string): Promise<TaskAssistantOption[]> {
  return apiFetch<TaskAssistantOption[]>(`/api/people?department=${department}&mode=options`)
}

export function fetchCategories(): Promise<TaskCategoryOption[]> {
  return apiFetch<TaskCategoryOption[]>('/api/categories')
}

export function useTaskReferenceData(department: string, includeAssistants: boolean, selected?: { assistantId: string; categoryId: string }) {
  const assistants = useQuery({
    queryKey: peopleKeys.options(department),
    queryFn: () => fetchPeopleOptions(department),
    enabled: includeAssistants,
    staleTime: FRESH.long,
    select: (items) => items.filter((item) => item.id === selected?.assistantId || (item.isActive && (item.role === 'user' || item.role === 'admin'))),
  })
  const categories = useQuery({
    queryKey: categoryKeys.all,
    queryFn: fetchCategories,
    staleTime: FRESH.long,
    select: (items) => items.filter((item) => item.isActive || item.id === selected?.categoryId),
  })
  return { assistants, categories }
}
