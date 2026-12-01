'use client'

import { useQuery } from '@tanstack/react-query'
import type { DashboardData } from '@/features/dashboard/types'
import { dashboardKeys } from '@/features/dashboard/queries/dashboard-keys'
import { apiFetch } from '@/lib/api-client'
import { FRESH } from '@/lib/query-freshness'

export function fetchDashboard(department: string): Promise<DashboardData> {
  return apiFetch<DashboardData>(`/api/dashboard?department=${department}`)
}

export function useDashboard(department: string) {
  return useQuery({
    queryKey: dashboardKeys.department(department),
    queryFn: () => fetchDashboard(department),
    staleTime: FRESH.short,
  })
}
