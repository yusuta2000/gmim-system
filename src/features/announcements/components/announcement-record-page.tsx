'use client'

import { Suspense } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { ErrorBlock, RecordContainer, RecordSkeleton, useDesktopPointer } from '@/components/design-system'
import { cameFrom } from '@/components/app-shell/previous-path'
import { portalHref, usePortalContext } from '@/components/app-shell/portal-context'
import { getNavigationItems, isCurrentPath } from '@/components/navigation/nav-config'
import { AnnouncementRecordBody } from '@/features/announcements/components/announcement-record'
import { AnnouncementsScreen } from '@/features/announcements/components/announcements-screen'
import { useMarkAnnouncementRead } from '@/features/announcements/queries/use-announcement-notifications'
import { useAnnouncements } from '@/features/announcements/queries/use-announcements'

// The announcement's own address (mail and the bell link here). Desktop mouse: the list with the record in the panel
// beside it. Phone and tablet: the record is the whole page, back to where the person came from.
export function AnnouncementRecord({ id }: { id: string }) {
  const { user, department } = usePortalContext()
  const router = useRouter()
  const pathname = usePathname()
  const desktop = useDesktopPointer()
  const announcements = useAnnouncements(department)
  const announcement = announcements.data?.find((item) => item.id === id)
  useMarkAnnouncementRead(announcement?.id)

  const listHref = portalHref('/announcements', user, department)
  if (desktop === null) return <div data-part="record-placeholder" aria-busy="true" className="min-h-[50dvh]" />

  const headingLevel = desktop ? 2 : 1
  const Heading = desktop ? 'h2' : 'h1'
  let body: React.ReactNode
  if (announcements.isPending) {
    body = <RecordSkeleton />
  } else if (announcements.isError) {
    body = <ErrorBlock message="Duyuru yüklenemedi." onRetry={() => announcements.refetch()} />
  } else if (!announcement) {
    body = (
      <div className="flex flex-col gap-2">
        <Heading className="text-focus-title text-ink">Duyuru bulunamadı</Heading>
        <p className="text-body text-ink-muted">Bu duyuru silinmiş ya da bu bölümde değil.</p>
      </div>
    )
  } else {
    body = <AnnouncementRecordBody announcement={announcement} headingLevel={headingLevel} />
  }

  if (desktop) {
    return (
      <>
        <Suspense><AnnouncementsScreen /></Suspense>
        <RecordContainer mode="panel" title={announcement?.title} recordKey={`${id}:${announcement ? 'ready' : 'loading'}`} onClose={() => router.push(listHref, { scroll: false })}>
          {body}
        </RecordContainer>
      </>
    )
  }

  const from = cameFrom(pathname)
  const list = from ? getNavigationItems(user).find((item) => isCurrentPath(from.split('?')[0], item.href)) : undefined
  return (
    <RecordContainer mode="page" backHref={list && from ? from : listHref} backLabel={list?.label ?? 'Duyurular'}>
      {body}
    </RecordContainer>
  )
}
