'use client'

import { useQuery } from '@tanstack/react-query'
import { approvalKeys } from '@/features/approvals/queries/approval-keys'
import { fetchPendingDuties, fetchPendingTasks } from '@/features/approvals/queries/approval-queries'
import { isManager } from '@/components/navigation/nav-config'
import type { SessionUser } from '@/lib/auth/session-repository'
import { FRESH } from '@/lib/query-freshness'

// What the Onaylar item counts: everything the approvals screen asks a manager to decide. Same keys and fetchers as
// that screen, so the number and the list come from one cache and refresh together. Nothing is asked for a user.
export function usePendingApprovalCount(user: SessionUser, department: SessionUser['department']): number | undefined {
  const enabled = isManager(user)
  const tasks = useQuery({ queryKey: approvalKeys.tasks(department), queryFn: () => fetchPendingTasks(department), staleTime: FRESH.short, enabled })
  const duties = useQuery({ queryKey: approvalKeys.duties(department), queryFn: () => fetchPendingDuties(department), staleTime: FRESH.short, enabled })
  if (!enabled || !tasks.data) return undefined
  return tasks.data.length + (duties.data?.length ?? 0)
}
