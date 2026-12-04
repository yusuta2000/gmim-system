import type { SessionUser } from '@/lib/auth/session-repository'

export type NotificationItem = {
  id: string
  title: string
  message: string
  type: string
  isRead: boolean
  relatedId: string | null
  taskDepartment?: SessionUser['department']
  taskTitle?: string
  createdAt: string
}

export type NotificationResponse = { notifications: NotificationItem[]; unreadCount: number }

export function isTaskResponseNotification(type: string): boolean {
  return type === 'task_accepted' || type === 'task_rejected'
}
