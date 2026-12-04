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

// GET /api/tasks?donem=acik (E1 bilet 02): the person's tasks of the open term, those like the notice first.
export type PeriodTaskQuery = { assistantId: string; benzer?: string; page?: number; pageSize?: number; search?: string }

export type PeriodTaskListResponse = Omit<TaskListResponse, 'items'> & {
  items: (TaskDto & { benzer: boolean })[]
  // No open term in the department: the range is the 30 days before the notice, and nothing may say "bu dönem".
  donemAcik: boolean
  aralik: { from: string; to: string }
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
