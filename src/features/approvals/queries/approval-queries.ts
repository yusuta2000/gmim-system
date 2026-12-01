'use client'

import { useQuery } from '@tanstack/react-query'
import { approvalKeys } from '@/features/approvals/queries/approval-keys'
import { apiFetch } from '@/lib/api-client'
import { FRESH } from '@/lib/query-freshness'

export type PendingTask = { id: string; description: string; date: string; points: number; hoursWorked: string | null; notes: string | null; assistant: { id: string; name: string }; category: { id: string; name: string } | null }
export type DutyChange = { id: string; changeType: string; dutyName: string; assistant: { id: string; name: string } }

export function fetchPendingTasks(department: string): Promise<PendingTask[]> {
  return apiFetch<PendingTask[]>(`/api/approve-task?department=${department}`)
}

export function fetchPendingDuties(department: string): Promise<DutyChange[]> {
  return apiFetch<DutyChange[]>(`/api/pending-duty?department=${department}`)
}

export function usePendingTasks(department: string) {
  return useQuery({ queryKey: approvalKeys.tasks(department), queryFn: () => fetchPendingTasks(department), staleTime: FRESH.short })
}

export function usePendingDuties(department: string) {
  return useQuery({ queryKey: approvalKeys.duties(department), queryFn: () => fetchPendingDuties(department), staleTime: FRESH.short })
}
