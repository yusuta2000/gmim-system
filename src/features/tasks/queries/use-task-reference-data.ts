'use client'

import { useQuery } from '@tanstack/react-query'
import { categoryKeys } from '@/features/management/categories/category-keys'
import { peopleKeys } from '@/features/people/queries/people-keys'
import { apiFetch } from '@/lib/api-client'

export type TaskAssistantOption = { id: string; name: string; isActive: boolean; role: string }
export type TaskCategoryOption = { id: string; name: string; points: number; isActive: boolean }

function fetchJson<T>(url: string): Promise<T> {
  return apiFetch<T>(url)
}

export function useTaskReferenceData(department: string, includeAssistants: boolean) {
  const assistants = useQuery({
    queryKey: peopleKeys.assistants(department),
    queryFn: () => fetchJson<TaskAssistantOption[]>(`/api/assistants?department=${department}`),
    enabled: includeAssistants,
    select: (items) => items.filter((item) => item.isActive && (item.role === 'user' || item.role === 'admin')),
  })
  const categories = useQuery({
    queryKey: categoryKeys.all,
    queryFn: () => fetchJson<TaskCategoryOption[]>('/api/categories'),
    select: (items) => items.filter((item) => item.isActive),
  })
  return { assistants, categories }
}
