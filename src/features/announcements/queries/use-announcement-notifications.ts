'use client'

import { useEffect, useRef } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { isAnnouncementNotice as isAnnouncementKind } from '@/components/app-shell/notification-link'
import { usePortalContext } from '@/components/app-shell/portal-context'
import { notificationKeys } from '@/features/notifications/queries/notification-keys'
import type { NotificationItem, NotificationResponse } from '@/features/notifications/types'
import { apiFetch } from '@/lib/api-client'
import { invalidateFor } from '@/lib/query-invalidation'

// An announcement has no read state of its own (no schema change): it is unread for a person while a notification about it
// ("Yeni Duyuru", a comment on theirs) is unread. The bell's list is the same cache entry, so this adds no request.
const isAnnouncementNotice = (item: NotificationItem) => !item.isRead && !!item.relatedId && isAnnouncementKind(item)

function useNotifications() {
  const { user } = usePortalContext()
  return useQuery({
    queryKey: notificationKeys.user(user.id),
    queryFn: () => apiFetch<NotificationResponse>(`/api/notifications?assistantId=${encodeURIComponent(user.id)}`),
  })
}

export function useUnreadAnnouncementIds(): ReadonlySet<string> {
  const items = useNotifications().data?.notifications
  return new Set((items ?? []).filter(isAnnouncementNotice).map((item) => item.relatedId!))
}

// Opening the record is reading it: its own unread notifications are marked read, once each.
export function useMarkAnnouncementRead(announcementId: string | undefined) {
  const { department } = usePortalContext()
  const queryClient = useQueryClient()
  const items = useNotifications().data?.notifications
  const sent = useRef(new Set<string>())
  const markRead = useMutation({
    mutationFn: (notificationId: string) => apiFetch('/api/notifications', { method: 'PUT', json: { notificationId } }),
    onSuccess: () => invalidateFor(queryClient, 'notificationsRead', department),
  })
  const { mutate } = markRead
  useEffect(() => {
    if (!announcementId || !items) return
    for (const item of items) {
      if (item.relatedId !== announcementId || !isAnnouncementNotice(item) || sent.current.has(item.id)) continue
      sent.current.add(item.id)
      mutate(item.id)
    }
  }, [announcementId, items, mutate])
}
