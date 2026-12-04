'use client'

import { useQuery } from '@tanstack/react-query'
import type { PointsResponse } from '@/features/points/types'
import { pointsKeys } from '@/features/points/queries/point-keys'
import { apiFetch } from '@/lib/api-client'
import { FRESH } from '@/lib/query-freshness'

export function fetchPoints(department: string): Promise<PointsResponse> {
  return apiFetch<PointsResponse>(`/api/points?department=${department}`)
}

export function usePoints(department: string, enabled = true) {
  return useQuery({ queryKey: pointsKeys.department(department), queryFn: () => fetchPoints(department), staleTime: FRESH.long, enabled })
}
