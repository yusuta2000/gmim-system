import type { QueryClient, QueryKey } from '@tanstack/react-query'
import { announcementKeys } from '@/features/announcements/queries/announcement-keys'
import { approvalKeys } from '@/features/approvals/queries/approval-keys'
import { calendarKeys } from '@/features/calendar/queries/calendar-keys'
import { dashboardKeys } from '@/features/dashboard/queries/dashboard-keys'
import { categoryKeys } from '@/features/management/categories/category-keys'
import { notificationKeys } from '@/features/notifications/queries/notification-keys'
import { peopleKeys } from '@/features/people/queries/people-keys'
import { pointsKeys } from '@/features/points/queries/point-keys'
import { reportKeys } from '@/features/reports/queries/report-keys'
import { taskKeys } from '@/features/tasks/queries/task-keys'

export type InvalidationEvent =
  | 'taskCreated' | 'taskResponded' | 'taskApproved' | 'taskDeleted'
  | 'examChanged' | 'supervisorAssigned' | 'scheduleChanged'
  | 'announcementChanged' | 'peopleChanged' | 'roleOrDutyChanged' | 'personRemoved' | 'categoryChanged'
  | 'periodReset' | 'importCommitted' | 'absenceAdded' | 'fixPlanApplied'
  | 'notificationsRead'

// The one table: which action makes which cached lists stale. Only the lists the action
// really changes are named, so no action refetches more than it must.
const stale: Record<InvalidationEvent, (department: string) => QueryKey[]> = {
  taskCreated: (d) => [...tasks(d), approvalKeys.tasks(d), pointsKeys.department(d), dashboardKeys.department(d), reportKeys.examSupervision(d)],
  taskResponded: (d) => [...tasks(d), pointsKeys.department(d), dashboardKeys.department(d), calendarKeys.department(d), reportKeys.examSupervision(d)],
  taskApproved: (d) => [approvalKeys.tasks(d), ...tasks(d), pointsKeys.department(d), dashboardKeys.department(d), reportKeys.examSupervision(d)],
  taskDeleted: (d) => [...tasks(d), approvalKeys.tasks(d), pointsKeys.department(d), dashboardKeys.department(d), calendarKeys.exams(d), reportKeys.examSupervision(d)],
  examChanged: (d) => [calendarKeys.exams(d), ...tasks(d), pointsKeys.department(d), dashboardKeys.department(d), reportKeys.examSupervision(d)],
  supervisorAssigned: (d) => [calendarKeys.exams(d), ...tasks(d), pointsKeys.department(d), dashboardKeys.department(d), reportKeys.examSupervision(d)],
  scheduleChanged: (d) => [calendarKeys.schedule(d)],
  announcementChanged: (d) => [announcementKeys.list(d), dashboardKeys.department(d)],
  peopleChanged: (d) => [peopleKeys.list(d), approvalKeys.duties(d), pointsKeys.department(d), dashboardKeys.department(d)],
  // A role change shows in the person's Peek (Temsilci or Ar.Gör.).
  roleOrDutyChanged: (d) => [peopleKeys.list(d), approvalKeys.duties(d), pointsKeys.people(d)],
  // Removing a person deletes their tasks, schedule, exam supervisors, pending duty changes and notifications.
  personRemoved: (d) => [...stale.peopleChanged(d), ...tasks(d), calendarKeys.department(d), approvalKeys.tasks(d), reportKeys.examSupervision(d)],
  categoryChanged: () => [categoryKeys.all],
  periodReset: (d) => [pointsKeys.department(d), ...tasks(d), dashboardKeys.department(d)],
  importCommitted: (d) => [...tasks(d), pointsKeys.department(d), dashboardKeys.department(d), calendarKeys.department(d), approvalKeys.tasks(d), reportKeys.examSupervision(d)],
  absenceAdded: (d) => [pointsKeys.department(d), ...tasks(d), dashboardKeys.department(d), reportKeys.examSupervision(d)],
  fixPlanApplied: (d) => [reportKeys.fixPlan(), reportKeys.examSupervision(d), pointsKeys.department(d), ...tasks(d), dashboardKeys.department(d)],
  // Cached per signed-in user; one browser holds one user's cache.
  notificationsRead: () => [notificationKeys.all],
}

// Task lists of the department and every open task record (a record key carries no department).
function tasks(department: string): QueryKey[] {
  return [taskKeys.department(department), taskKeys.records()]
}

export function invalidationsFor(event: InvalidationEvent, department: string): QueryKey[] {
  return stale[event](department)
}

export async function invalidateFor(queryClient: QueryClient, event: InvalidationEvent, department: string) {
  await Promise.all(invalidationsFor(event, department).map((queryKey) => queryClient.invalidateQueries({ queryKey })))
}

// A new notification means someone else changed something that concerns this person. Which lists that makes stale,
// by notification type (the types the server writes). Unknown types change nothing.
const staleForNotification: Record<string, (department: string) => QueryKey[]> = {
  task_pending: (d) => [approvalKeys.department(d), dashboardKeys.department(d)],
  task_assigned: (d) => [...tasks(d), dashboardKeys.department(d), calendarKeys.exams(d)],
  exam_assigned: (d) => [...tasks(d), dashboardKeys.department(d), calendarKeys.exams(d)],
  // 'info' carries announcements (and "new person added" for managers).
  info: (d) => [announcementKeys.list(d), dashboardKeys.department(d), peopleKeys.list(d)],
  // 'success' and 'warning' report an answer to your request: a task approved or rejected, a duty change decided.
  success: (d) => [...tasks(d), dashboardKeys.department(d), pointsKeys.department(d), peopleKeys.list(d)],
  warning: (d) => [...tasks(d), dashboardKeys.department(d), pointsKeys.department(d), peopleKeys.list(d)],
}

export async function invalidateForNotificationTypes(queryClient: QueryClient, types: string[], department: string) {
  const keys = [...new Set(types)].flatMap((type) => staleForNotification[type]?.(department) ?? [])
  await Promise.all(keys.map((queryKey) => queryClient.invalidateQueries({ queryKey })))
}

// Types of the notifications that arrived since the last poll. `items` is newest first. First load (no previous
// newest id) and an unchanged newest id mean nothing is new; a previous id that fell out of the list means all are.
export function newNotificationTypes(previousNewestId: string | null, items: { id: string; type: string }[]): string[] {
  if (previousNewestId === null || items.length === 0 || items[0].id === previousNewestId) return []
  const seenAt = items.findIndex((item) => item.id === previousNewestId)
  return (seenAt === -1 ? items : items.slice(0, seenAt)).map((item) => item.type)
}
