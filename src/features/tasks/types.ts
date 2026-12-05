export type TaskStatus = 'pending' | 'assigned' | 'approved' | 'rejected'

export type TaskDto = {
  id: string
  number: number
  description: string
  hoursWorked: string | null
  date: string
  points: number
  status: TaskStatus
  source: string
  notes: string | null
  rejectionReason: string | null
  assistantId: string
  categoryId: string | null
  createdAt: string
  assistant: {
    id: string
    name: string
    department: string
    totalPoints: number
    isActive: boolean
  }
  category: { id: string; name: string; points: number } | null
}

export type TaskListResponse = {
  items: TaskDto[]
  page: number
  pageSize: number
  total: number
  totalPages: number
}

// GET /api/tasks?donem=acik: a person's tasks of the period. With `benzer` (bildirim kipi, E1) those like the notice
// first, in the notice's range; without it (kişi kipi, E3) every task from the period start on.
export type PeriodTaskQuery = { assistantId: string; benzer?: string; page?: number; pageSize?: number; search?: string }

export type PeriodTaskListResponse = Omit<TaskListResponse, 'items'> & {
  items: (TaskDto & { benzer: boolean })[]
  kip: 'bildirim' | 'kisi'
  // No period start in the department: nothing may say "bu dönem" (a notice's range is then its 30 days).
  donemAcik: boolean
  // Istanbul days; null is open (kişi kipi: no end; no period start: from the first task).
  aralik: { from: string | null; to: string | null }
  // This period's approved tasks without Yurtdışı Telafisi: the Görevlendirme sırası's count for the person.
  onayliSayi: number
}

export type TaskFilters = {
  page: number
  pageSize?: number
  search?: string
  status?: TaskStatus
  // A Görevler section asks for several statuses at once (D3); `status` is the one the person picked in the filter.
  statuses?: TaskStatus[]
  assistantId?: string
  categoryId?: string
  dateFrom?: string
  dateTo?: string
}
