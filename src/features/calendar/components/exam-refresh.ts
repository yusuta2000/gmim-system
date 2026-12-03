import type { QueryClient } from '@tanstack/react-query'
import { calendarKeys } from '@/features/calendar/queries/calendar-keys'
import { ApiError } from '@/lib/api-client'
import { invalidateFor } from '@/lib/query-invalidation'

// 409 CONFLICT: the exam or a task changed since this screen loaded it. (CONFIRM_REQUIRED is also a 409, but a question.)
export const isConflict = (error: unknown) => error instanceof ApiError && error.status === 409 && error.code === 'CONFLICT'

// After any change to one exam. The record is cached under the portal's department, which for a dekan can differ from
// the exam's own department, so it is refreshed by its own key as well.
export async function refreshExam(queryClient: QueryClient, event: 'examChanged' | 'supervisorAssigned', examDepartment: string, portalDepartment: string, examId: string) {
  const affected = invalidateFor(queryClient, event, examDepartment)
  const record = portalDepartment !== examDepartment
    ? queryClient.invalidateQueries({ queryKey: calendarKeys.exam(portalDepartment, examId) })
    : undefined
  await Promise.all([affected, record])
}
