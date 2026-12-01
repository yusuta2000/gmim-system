'use client'

import { useQuery } from '@tanstack/react-query'
import { announcementKeys } from './announcement-keys'
import type { AnnouncementDto } from '@/features/announcements/types'
import { apiFetch } from '@/lib/api-client'
import { FRESH } from '@/lib/query-freshness'

export function fetchAnnouncements(department: string): Promise<AnnouncementDto[]> {
  return apiFetch<AnnouncementDto[]>(`/api/announcements?department=${department}`)
}

export function useAnnouncements(department: string) {
  return useQuery({
    queryKey: announcementKeys.list(department),
    queryFn: () => fetchAnnouncements(department),
    staleTime: FRESH.long,
  })
}
