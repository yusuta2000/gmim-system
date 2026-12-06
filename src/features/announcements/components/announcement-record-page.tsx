'use client'

import { Suspense } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ErrorBlock, RecordMissing, RecordSkeleton } from '@/components/design-system'
import { usePortalContext } from '@/components/app-shell/portal-context'
import { ownScreenHref } from '@/components/entity/record-opening'
import { RecordNavigation, useScreenOpening } from '@/components/entity/record-navigation'
import { AnnouncementRecordBody } from '@/features/announcements/components/announcement-record'
import { AnnouncementsScreen } from '@/features/announcements/components/announcements-screen'
import { useMarkAnnouncementRead } from '@/features/announcements/queries/use-announcement-notifications'
import { announcementKeys } from '@/features/announcements/queries/announcement-keys'
import { fetchAnnouncements, useAnnouncements } from '@/features/announcements/queries/use-announcements'
import { FRESH } from '@/lib/query-freshness'
import { linkDepartment, recordHref } from '@/lib/record-links'

// The announcement's own address (mail and the bell link here). Duyurular is a list screen: its record is the whole page
// at every width, under the list's menu, back to where the person came from (ADR-0029 madde 2).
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
  const opening = useScreenOpening()
  const listHref = ownScreenHref('announcement', user.role, linkDepartment(user, department))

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
      opening={opening}
      title={announcement?.title}
      recordKey={`${id}:${announcement ? 'ready' : 'loading'}`}
      returnFocusHref={recordHref('announcement', id, linkDepartment(user, department))}
    >
      {renderBody}
    </RecordNavigation>
  )
}
