'use client'

import { useQuery } from '@tanstack/react-query'
import type { PointsResponse } from '@/features/points/types'
import { apiFetch } from '@/lib/api-client'

export const pointsKeys = {
  all: ['points'] as const,
  department: (department: string) => ['points', department] as const,
}

function fetchPoints(department: string): Promise<PointsResponse> {
  return apiFetch<PointsResponse>(`/api/points?department=${department}`)
}

export function usePoints(department: string) {
  return useQuery({ queryKey: pointsKeys.department(department), queryFn: () => fetchPoints(department) })
}
