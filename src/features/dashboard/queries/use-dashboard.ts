'use client'

import { useQuery } from '@tanstack/react-query'
import type { DashboardData } from '@/features/dashboard/types'
import { apiFetch } from '@/lib/api-client'

export const dashboardKeys = {
  all: ['dashboard'] as const,
  department: (department: string) => ['dashboard', department] as const,
}

function fetchDashboard(department: string): Promise<DashboardData> {
  return apiFetch<DashboardData>(`/api/dashboard?department=${department}`)
}

export function useDashboard(department: string) {
  return useQuery({
    queryKey: dashboardKeys.department(department),
    queryFn: () => fetchDashboard(department),
  })
}
