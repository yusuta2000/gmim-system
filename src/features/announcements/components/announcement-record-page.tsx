'use client'

import { Suspense } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ErrorBlock, RecordSkeleton } from '@/components/design-system'
import { portalHref, usePortalContext } from '@/components/app-shell/portal-context'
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

  function renderBody(headingLevel: 1 | 2) {
    if (announcements.isPending || (!announcement && other.isFetching)) return <RecordSkeleton />
    if (announcements.isError) return <ErrorBlock message="Duyuru yüklenemedi." onRetry={() => announcements.refetch()} />
    if (!announcement) {
      const Heading = headingLevel === 2 ? 'h2' : 'h1'
      return (
        <div className="flex flex-col gap-2">
          <Heading className="text-focus-title text-ink">Duyuru bulunamadı</Heading>
          <p className="text-body text-ink-muted">Bu duyuru silinmiş ya da bu bölümde değil.</p>
        </div>
      )
    }
    return <AnnouncementRecordBody announcement={announcement} department={recordDepartment} headingLevel={headingLevel} />
  }

  return (
    <RecordNavigation
      list={<Suspense><AnnouncementsScreen /></Suspense>}
      backHref={portalHref('/announcements', user, department)}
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
