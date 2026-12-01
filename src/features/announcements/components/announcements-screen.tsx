'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { DecisionDialog, EmptyLine, ErrorBlock, ListSkeleton, notify, PageHeader, Row, SectionLabel } from '@/components/design-system'
import { usePortalContext } from '@/components/app-shell/portal-context'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useUnreadAnnouncementIds } from '@/features/announcements/queries/use-announcement-notifications'
import { useAnnouncements } from '@/features/announcements/queries/use-announcements'
import type { AnnouncementDto } from '@/features/announcements/types'
import { apiFetch } from '@/lib/api-client'
import { formatMomentDay } from '@/lib/format'
import { invalidateFor } from '@/lib/query-invalidation'
import { recordHref } from '@/lib/record-links'

// Canvas T 13, M 14 (brief §9.4): the newest unread announcement leads, unboxed (title and two lines of its text); the
// others are single lines. Reading, commenting and deleting happen on the record (/announcements/<id>).
export function AnnouncementsScreen() {
  const { department, user } = usePortalContext()
  const announcements = useAnnouncements(department)
  const unread = useUnreadAnnouncementIds()
  const [creating, setCreating] = useState(false)
  const canManage = user.role !== 'user'
  const linkDepartment = user.role === 'dekan' ? department : undefined

  const list = announcements.data ?? []
  // The list arrives newest first, so the first unread one is the newest unread; everything read leaves the newest on top.
  const focus = list.find((announcement) => unread.has(announcement.id)) ?? list[0]
  const others = list.filter((announcement) => announcement !== focus)

  return (
    <div className="max-w-xl">
      <PageHeader
        title="Duyurular"
        actions={canManage ? <Button type="button" onClick={() => setCreating(true)}>Yeni duyuru</Button> : undefined}
      />
      {announcements.isPending ? (
        <ListSkeleton />
      ) : announcements.isError ? (
        <ErrorBlock message="Duyurular yüklenemedi." onRetry={() => announcements.refetch()} />
      ) : !focus ? (
        <EmptyLine text="Henüz duyuru yok." />
      ) : (
        <>
          <FocusAnnouncement announcement={focus} href={recordHref('announcement', focus.id, linkDepartment)} />
          {others.length > 0 && (
            <section className="mt-8 lg:mt-10">
              <SectionLabel>Önceki duyurular</SectionLabel>
              <ul aria-label="Önceki duyurular">
                {others.map((announcement) => (
                  <Row
                    key={announcement.id}
                    title={announcement.title}
                    href={recordHref('announcement', announcement.id, linkDepartment)}
                    meta={`${announcement.author.name}, ${formatMomentDay(announcement.createdAt, 'short')}`}
                  />
                ))}
              </ul>
            </section>
          )}
        </>
      )}
      {canManage && <NewAnnouncement open={creating} onOpenChange={setCreating} department={department} />}
    </div>
  )
}

function FocusAnnouncement({ announcement, href }: { announcement: AnnouncementDto; href: string }) {
  return (
    <Link href={href} data-part="focus-announcement" className="group block rounded-control outline-offset-4">
      <h2 title={announcement.title} className="text-focus-title text-balance wrap-anywhere text-ink group-hover:underline group-hover:underline-offset-3">{announcement.title}</h2>
      <p className="mt-2 line-clamp-2 text-body wrap-anywhere text-ink">{announcement.content}</p>
      <p className="mt-2 text-meta text-ink-muted">{announcement.author.name}, {formatMomentDay(announcement.createdAt, 'short')}</p>
    </Link>
  )
}

// "Yeni duyuru" is a decision in a dialog (phone: bottom sheet). Nothing is published, and nothing said, until the server answers.
function NewAnnouncement({ open, onOpenChange, department }: { open: boolean; onOpenChange: (open: boolean) => void; department: string }) {
  const queryClient = useQueryClient()
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const publish = useMutation({
    mutationFn: () => apiFetch('/api/announcements', { method: 'POST', json: { title, content, department } }),
    onSuccess: async () => {
      notify('Duyuru yayınlandı.')
      setTitle('')
      setContent('')
      onOpenChange(false)
      await invalidateFor(queryClient, 'announcementChanged', department)
    },
  })
  const close = (next: boolean) => {
    if (!next) publish.reset()
    onOpenChange(next)
  }

  return (
    <DecisionDialog
      open={open}
      onOpenChange={close}
      title="Yeni duyuru"
      description="Yalnızca seçili bölümde yayınlanır."
      actions={{ primary: { label: 'Yayınla', pending: publish.isPending, onClick: () => publish.mutateAsync().catch(() => undefined) } }}
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="announcement-title" className="text-meta text-ink-muted">Başlık</Label>
          <Input id="announcement-title" enterKeyHint="next" value={title} onChange={(event) => setTitle(event.target.value)} maxLength={160} />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="announcement-content" className="text-meta text-ink-muted">İçerik</Label>
          <Textarea id="announcement-content" value={content} onChange={(event) => setContent(event.target.value)} rows={5} maxLength={10_000} />
        </div>
        {publish.isError && <p role="alert" className="text-meta text-ink">{publish.error.message}</p>}
      </div>
    </DecisionDialog>
  )
}
