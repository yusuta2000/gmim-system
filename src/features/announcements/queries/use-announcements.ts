'use client'

import { useQuery } from '@tanstack/react-query'
import { announcementKeys } from './announcement-keys'
import type { AnnouncementDto } from '@/features/announcements/types'
import { apiFetch } from '@/lib/api-client'

export function useAnnouncements(department: string) {
  return useQuery({
    queryKey: announcementKeys.list(department),
    queryFn: async () => {
      return apiFetch<AnnouncementDto[]>(`/api/announcements?department=${department}`)
    },
  })
}
