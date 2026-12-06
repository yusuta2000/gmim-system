'use client'

import { Suspense } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ErrorBlock, RecordMissing, RecordSkeleton } from '@/components/design-system'
import { usePortalContext } from '@/components/app-shell/portal-context'
import { ownScreenHref } from '@/components/entity/record-opening'
import { RecordNavigation } from '@/components/entity/record-navigation'
import { AnnouncementRecordBody } from '@/features/announcements/components/announcement-record'
import { AnnouncementsScreen } from '@/features/announcements/components/announcements-screen'
import { useMarkAnnouncementRead } from '@/features/announcements/queries/use-announcement-notifications'
import { announcementKeys } from '@/features/announcements/queries/announcement-keys'
import { fetchAnnouncements, useAnnouncements } from '@/features/announcements/queries/use-announcements'
import { FRESH } from '@/lib/query-freshness'
import { recordHref } from '@/lib/record-links'

// The announcement's own address (mail and the bell link here). Desktop mouse: the list with the record in the panel
// beside it. Phone and tablet: the record is the whole page, back to where the person came from.
export function AnnouncementRecord({ id }: { id: string }) {
  const { user, department } = usePortalContext()
  const announcements = useAnnouncements(department)
  const inShown = announcements.data?.find((item) => item.id === id)
  // The Dekan sees both departments, so a link from the other one's notification opens too. Nobody else looks beyond their own.
  const otherDepartment = department === 'GMIM' ? 'DUIM' : 'GMIM'
  const other = useQuery({
    queryKey: announcementKeys.list(otherDepartment),
    queryFn: () => fetchAnnouncements(otherDepartment),
    staleTime: FRESH.long,
    enabled: user.role === 'dekan' && announcements.isSuccess && !inShown,
  })
  const announcement = inShown ?? other.data?.find((item) => item.id === id)
  const recordDepartment = inShown ? department : otherDepartment
  useMarkAnnouncementRead(announcement?.id)
  const listHref = ownScreenHref('announcement', user.role, user.role === 'dekan' ? department : undefined)

  function renderBody(headingLevel: 1 | 2) {
    if (announcements.isPending || (!announcement && other.isFetching)) return <RecordSkeleton />
    if (announcements.isError) return <ErrorBlock message="Duyuru alınamadı." onRetry={() => announcements.refetch()} />
    if (!announcement) return <RecordMissing noun="Duyuru" backHref={listHref} backLabel="Duyurulara dön" headingLevel={headingLevel} />
    return <AnnouncementRecordBody announcement={announcement} department={recordDepartment} headingLevel={headingLevel} />
  }

  return (
    <RecordNavigation
      list={<Suspense><AnnouncementsScreen /></Suspense>}
      backHref={listHref}
      backLabel="Duyurular"
      returnToPrevious
      title={announcement?.title}
      recordKey={`${id}:${announcement ? 'ready' : 'loading'}`}
      returnFocusHref={recordHref('announcement', id, user.role === 'dekan' ? department : undefined)}
    >
      {renderBody}
    </RecordNavigation>
  )
}
