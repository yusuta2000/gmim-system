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
  roleOrDutyChanged: (d) => [peopleKeys.list(d), approvalKeys.duties(d)],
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
