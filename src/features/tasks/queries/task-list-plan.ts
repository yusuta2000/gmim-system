import { taskKeys } from '@/features/tasks/queries/task-keys'
import { fetchTasks } from '@/features/tasks/queries/use-tasks'
import type { TaskFilters, TaskStatus } from '@/features/tasks/types'
import type { SessionUser } from '@/lib/auth/session-repository'
import { FRESH } from '@/lib/query-freshness'

// Waiting sections come first and their rows do not repeat the section name as a tag.
type Section = { key: string; label?: string; statuses: TaskStatus[]; paged: boolean; tagged: boolean }
const ALL: TaskStatus[] = ['pending', 'assigned', 'approved', 'rejected']

function sectionsFor(manager: boolean, picked: TaskStatus | undefined): Section[] {
  if (picked) return [{ key: picked, statuses: [picked], paged: true, tagged: false }]
  if (manager) {
    return [
      { key: 'pending', label: 'Onay bekleyen', statuses: ['pending'], paged: false, tagged: false },
      { key: 'assigned', label: 'Yanıt bekleyen', statuses: ['assigned'], paged: false, tagged: false },
      { key: 'done', label: 'Son sonuçlananlar', statuses: ['approved', 'rejected'], paged: true, tagged: true },
    ]
  }
  return [
    { key: 'assigned', label: 'Yanıt bekleyen', statuses: ['assigned'], paged: false, tagged: false },
    { key: 'other', label: 'Diğer görevler', statuses: ALL.filter((status) => status !== 'assigned'), paged: true, tagged: true },
  ]
}

export type TaskFilterDraft = { search: string; status: string; assistantId: string; categoryId: string; dateFrom: string; dateTo: string }

export function taskListPlan(department: string, role: SessionUser['role'], searchParams: Pick<URLSearchParams, 'get'>) {
  const manager = role !== 'user'
  const page = Math.max(1, Number(searchParams.get('page')) || 1)
  const current: TaskFilterDraft = {
    search: searchParams.get('search') || '',
    status: searchParams.get('status') || '',
    assistantId: manager ? searchParams.get('assistantId') || '' : '',
    categoryId: searchParams.get('categoryId') || '',
    dateFrom: searchParams.get('dateFrom') || '',
    dateTo: searchParams.get('dateTo') || '',
  }
  const picked = ALL.find((status) => status === current.status)
  const base = {
    search: current.search || undefined,
    assistantId: current.assistantId || undefined,
    categoryId: current.categoryId || undefined,
    dateFrom: current.dateFrom || undefined,
    dateTo: current.dateTo || undefined,
  }
  const sections = sectionsFor(manager, picked).map((section) => {
    const filters: TaskFilters = { ...base, statuses: section.statuses, page: section.paged ? page : 1, pageSize: section.paged ? 20 : 50 }
    return {
      ...section,
      query: { queryKey: taskKeys.list(department, filters), queryFn: () => fetchTasks(department, filters), staleTime: FRESH.short },
    }
  })
  return { manager, current, picked, sections }
}
