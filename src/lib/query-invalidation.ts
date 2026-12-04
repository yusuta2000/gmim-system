import type { QueryClient, QueryKey } from '@tanstack/react-query'
import { announcementKeys } from '@/features/announcements/queries/announcement-keys'
import { approvalKeys } from '@/features/approvals/queries/approval-keys'
import { calendarKeys } from '@/features/calendar/queries/calendar-keys'
import { dashboardKeys } from '@/features/dashboard/queries/dashboard-keys'
import { categoryKeys } from '@/features/management/categories/category-keys'
import { notificationKeys } from '@/features/notifications/queries/notification-keys'
import { isTaskResponseNotification, type NotificationItem } from '@/features/notifications/types'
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
  taskResponded: taskResponseKeys,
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

function taskResponseKeys(department: string, records: QueryKey[] = [taskKeys.records()]): QueryKey[] {
  return [taskKeys.department(department), ...records, pointsKeys.department(department), dashboardKeys.department(department), calendarKeys.department(department), reportKeys.examSupervision(department)]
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

type InvalidationNotification = Pick<NotificationItem, 'type' | 'relatedId' | 'taskDepartment'>

export async function invalidateForNotifications(queryClient: QueryClient, items: InvalidationNotification[], department: string) {
  const types = new Set<string>()
  const remotePendingDepartments = new Set<string>()
  const taskResponses = new Map<string, Set<string>>()
  for (const { type, relatedId, taskDepartment } of items) {
    if (type === 'task_pending' && taskDepartment && taskDepartment !== department) {
      remotePendingDepartments.add(taskDepartment)
      continue
    }
    if (!isTaskResponseNotification(type)) {
      types.add(type)
      continue
    }
    if (!taskDepartment || !relatedId) continue
    const taskIds = taskResponses.get(taskDepartment) ?? new Set<string>()
    taskIds.add(relatedId)
    taskResponses.set(taskDepartment, taskIds)
  }

  const keys = [...types].flatMap((type) => staleForNotification[type]?.(department) ?? [])
  await Promise.all([
    ...keys.map((queryKey) => queryClient.invalidateQueries({ queryKey })),
    ...[...remotePendingDepartments].flatMap((taskDepartment) => staleForNotification.task_pending(taskDepartment)
      .map((queryKey) => queryClient.invalidateQueries({ queryKey, refetchType: 'none' }))),
    ...[...taskResponses].flatMap(([taskDepartment, taskIds]) => {
      const refetchType = taskDepartment === department ? 'active' : 'none'
      return taskResponseKeys(taskDepartment, [...taskIds].map(taskKeys.record))
        .map((queryKey) => queryClient.invalidateQueries({ queryKey, refetchType }))
    }),
  ])
}

// `items` is newest first. The first load sets the baseline; null means the previous list was empty.
export function newNotifications<T extends { id: string }>(previousNewestId: string | null | undefined, items: T[]): T[] {
  if (previousNewestId === undefined || items.length === 0 || items[0].id === previousNewestId) return []
  const seenAt = items.findIndex((item) => item.id === previousNewestId)
  return seenAt === -1 ? items : items.slice(0, seenAt)
}
