export type NotificationItem = {
  id: string
  title: string
  message: string
  type: string
  isRead: boolean
  relatedId: string | null
  createdAt: string
}

export type NotificationResponse = { notifications: NotificationItem[]; unreadCount: number }
