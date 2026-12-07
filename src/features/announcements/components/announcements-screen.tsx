'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { DecisionDialog, EmptyLine, ErrorBlock, Field, fieldControl, fieldTextarea, FormError, ListSkeleton, notify, PageHeader, Row, SectionLabel } from '@/components/design-system'
import { usePortalContext } from '@/components/app-shell/portal-context'
import { useRecordLink, type RecordLinkProps } from '@/components/entity/record-navigation-context'
import { Button } from '@/components/ui/button'
import { useUnreadAnnouncementIds } from '@/features/announcements/queries/use-announcement-notifications'
import { useAnnouncements } from '@/features/announcements/queries/use-announcements'
import type { AnnouncementDto } from '@/features/announcements/types'
import { apiFetch } from '@/lib/api-client'
import { formatMomentDay } from '@/lib/format'
import { invalidateFor } from '@/lib/query-invalidation'
import { linkDepartment, recordHref } from '@/lib/record-links'

// Canvas T 13, M 14 (brief §9.4): the newest unread announcement leads, unboxed (title and two lines of its text); the
// others are single lines. Reading, commenting and deleting happen on the record (/announcements/<id>).
export function AnnouncementsScreen() {
  const { department, user } = usePortalContext()
  const announcements = useAnnouncements(department)
  const unread = useUnreadAnnouncementIds()
  const [creating, setCreating] = useState(false)
  const canManage = user.role !== 'user'
  // The way back from the record puts focus on the row that opened it (spec E3.5 G37). Beside an open record the list
  // replaces it, so closing still returns to the list, as in Görevler.
  const links = useRecordLink()
  const pathname = usePathname()
  // Beside an open announcement the list marks its row (DESIGN.md "Layout").
  const openId = pathname.startsWith('/announcements/') ? pathname.split('/')[2] : undefined
  const linkTo = (id: string) => links(recordHref('announcement', id, linkDepartment(user, department)), `announcement:${id}`, { mode: pathname === '/announcements' ? 'open' : 'replace' })

  const list = announcements.data ?? []
  // The list arrives newest first, so the first unread one is the newest unread; everything read leaves the newest on top.
  const focus = list.find((announcement) => unread.has(announcement.id)) ?? list[0]
  const others = list.filter((announcement) => announcement !== focus)

  return (
    <div>
      <PageHeader
        title="Duyurular"
        actions={canManage ? <Button type="button" onClick={() => setCreating(true)}>Yeni duyuru</Button> : undefined}
      />
      {announcements.isPending ? (
        <ListSkeleton />
      ) : announcements.isError ? (
        <ErrorBlock message="Duyurular alınamadı." onRetry={() => announcements.refetch()} />
      ) : !focus ? (
        <EmptyLine text="Henüz duyuru yok." />
      ) : (
        <>
          <FocusAnnouncement announcement={focus} link={linkTo(focus.id)} />
          {others.length > 0 && (
            <section className="mt-8 lg:mt-10">
              <SectionLabel>Önceki duyurular</SectionLabel>
              <ul aria-label="Önceki duyurular">
                {others.map((announcement) => {
                  const { href, ...linkProps } = linkTo(announcement.id)
                  return (
                    <Row
                      key={announcement.id}
                      title={announcement.title}
                      href={href}
                      linkProps={linkProps}
                      current={announcement.id === openId}
                      meta={`${announcement.author.name}, ${formatMomentDay(announcement.createdAt, 'short')}`}
                    />
                  )
                })}
              </ul>
            </section>
          )}
        </>
      )}
      {canManage && <NewAnnouncement open={creating} onOpenChange={setCreating} department={department} />}
    </div>
  )
}

function FocusAnnouncement({ announcement, link }: { announcement: AnnouncementDto; link: RecordLinkProps }) {
  return (
    <Link {...link} data-part="focus-announcement" className="group block rounded-control outline-offset-4">
      <h2 title={announcement.title} className="text-focus-title text-balance wrap-anywhere group-hover:underline group-hover:underline-offset-3">{announcement.title}</h2>
      <p className="mt-2 line-clamp-2 text-body wrap-anywhere">{announcement.content}</p>
      <p className="mt-2 text-meta">{announcement.author.name}, {formatMomentDay(announcement.createdAt, 'short')}</p>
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
        <Field id="announcement-title" label="Başlık">
          {(control) => <input {...control} enterKeyHint="next" value={title} onChange={(event) => setTitle(event.target.value)} maxLength={160} className={fieldControl} />}
        </Field>
        <Field id="announcement-content" label="İçerik">
          {(control) => <textarea {...control} value={content} onChange={(event) => setContent(event.target.value)} rows={5} maxLength={10_000} className={fieldTextarea} />}
        </Field>
        {publish.isError && <FormError>{publish.error.message}</FormError>}
      </div>
    </DecisionDialog>
  )
}
