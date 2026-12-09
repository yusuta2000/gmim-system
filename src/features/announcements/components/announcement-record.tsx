'use client'

import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { DecisionDialog, EmptyLine, Field, fieldTextarea, FormError, notify, RecordActions, RecordGrid, RecordMenu, SectionLabel } from '@/components/design-system'
import { portalHref, usePortalContext } from '@/components/app-shell/portal-context'
import { useRecordNavigationSession } from '@/components/entity/record-navigation-context'
import { Button } from '@/components/ui/button'
import type { AnnouncementDto } from '@/features/announcements/types'
import { apiFetch } from '@/lib/api-client'
import { formatDateTime, formatMomentDay, roleLabel, type Role } from '@/lib/format'
import { shownRole } from '@/lib/authorization/roles'
import { invalidateFor } from '@/lib/query-invalidation'

// The announcement's record (canvas T 14, brief §9.3): head and properties on the one grid, the text under it, then the
// comments. A manager can delete it from the "•••" in the record head, in a confirmation dialog.
// `department` is the one the announcement belongs to (a Dekan may be viewing the other).
export function AnnouncementRecordBody({ announcement, department, headingLevel }: { announcement: AnnouncementDto; department: 'GMIM' | 'DUIM'; headingLevel: 1 | 2 }) {
  const sectionLevel = headingLevel === 1 ? 2 : 3
  return (
    <div className="flex min-w-0 flex-col gap-8">
      <div className="flex min-w-0 flex-col gap-6">
        <RecordGrid
          title={announcement.title}
          fullTitle
          headingLevel={headingLevel}
          kind="Duyuru"
          keyRows={[
            { label: 'Yayın', value: formatMomentDay(announcement.createdAt, 'long') },
            { label: 'Yazan', value: announcement.author.name },
          ]}
          rows={[]}
        />
        {/* A pasted address has no break points: it wraps anywhere instead of widening the page. */}
        <p data-slot="announcement-body" data-wrap="anywhere" className="whitespace-pre-wrap text-body wrap-anywhere">{announcement.content}</p>
      </div>
      <section>
        <SectionLabel level={sectionLevel}>Yorumlar</SectionLabel>
        {announcement.comments.length === 0 ? (
          <EmptyLine text="Henüz yorum yok." />
        ) : (
          <ul>
            {announcement.comments.map((comment) => (
              <li key={comment.id} className="list-none border-b border-hairline py-3.5 last:border-transparent lg:py-2.5">
                <p className="text-meta">
                  <span className="text-ink">{comment.author.name}</span>, {roleLabel(shownRole(comment.author.role as Role, comment.author.id), department)}, {formatDateTime(comment.createdAt, 'relative')}
                </p>
                <p className="mt-1 whitespace-pre-wrap text-body wrap-anywhere">{comment.content}</p>
              </li>
            ))}
          </ul>
        )}
        <CommentForm announcementId={announcement.id} department={department} />
      </section>
      <DeleteAnnouncement announcement={announcement} department={department} />
    </div>
  )
}

function CommentForm({ announcementId, department }: { announcementId: string; department: string }) {
  const queryClient = useQueryClient()
  const [content, setContent] = useState('')
  const add = useMutation({
    mutationFn: (text: string) => apiFetch('/api/announcements', { method: 'PUT', json: { announcementId, content: text } }),
    onSuccess: async () => {
      setContent('')
      notify('Yorum eklendi.')
      await invalidateFor(queryClient, 'announcementChanged', department)
    },
  })
  const text = content.trim()
  return (
    <form
      className="mt-4 flex flex-col gap-2"
      onSubmit={(event) => {
        event.preventDefault()
        if (text && !add.isPending) add.mutate(text)
      }}
    >
      <Field id="announcement-comment" label="Yorumunuz" hideLabel error={add.isError ? add.error.message : undefined}>
        {(control) => <textarea {...control} value={content} onChange={(event) => setContent(event.target.value)} rows={3} maxLength={2000} placeholder="Yorum yazın" className={fieldTextarea} />}
      </Field>
      <Button type="submit" variant="secondary" className="self-start" disabled={!text || add.isPending} aria-busy={add.isPending || undefined}>
        {add.isPending ? 'Gönderiliyor' : 'Yorum ekle'}
      </Button>
    </form>
  )
}

function DeleteAnnouncement({ announcement, department }: { announcement: AnnouncementDto; department: string }) {
  const { user, department: shown } = usePortalContext()
  const router = useRouter()
  const navigation = useRecordNavigationSession()
  const queryClient = useQueryClient()
  const [open, setOpen] = useState(false)
  const more = useRef<HTMLButtonElement>(null)
  const remove = useMutation({
    mutationFn: () => apiFetch(`/api/announcements?id=${encodeURIComponent(announcement.id)}`, { method: 'DELETE' }),
    onSuccess: async () => {
      notify('Duyuru silindi.')
      setOpen(false)
      // Back to where it was opened from, the list otherwise (ADR-0029 madde 4, E3.5 G38).
      const listHref = portalHref('/announcements', user, shown)
      if (navigation) navigation.close(listHref)
      else router.push(listHref)
      await invalidateFor(queryClient, 'announcementChanged', department)
    },
  })
  if (user.role === 'user') return null
  return (
    <>
      <RecordActions>
        <RecordMenu ref={more} label="Duyuru işlemleri" items={[{ label: 'Duyuruyu sil', danger: true, onSelect: () => setOpen(true) }]} />
      </RecordActions>
      <DecisionDialog
        open={open}
        onOpenChange={(next) => { if (!next) remove.reset(); setOpen(next) }}
        returnFocus={() => more.current}
        title="Duyuru silinsin mi?"
        description={`“${announcement.title}” ve yorumları kalıcı olarak silinecek.`}
        actions={{ primary: { label: 'Sil', pending: remove.isPending, onClick: () => remove.mutateAsync().catch(() => undefined) }, danger: true }}
      >
        {remove.isError ? <FormError>{remove.error.message}</FormError> : null}
      </DecisionDialog>
    </>
  )
}
