'use client'

import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import Link from 'next/link'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from '@ui-sdk/react/popover'
import { EmptyLine, ErrorBlock, ListSkeleton } from '@/components/design-system'
import { SectionLabel } from '@/components/design-system/section-label'
import { groupNotifications, sentenceCase, type NotificationGroup } from '@/components/app-shell/notification-list'
import { SHELL_GAP_PX } from '@/components/app-shell/shell-geometry'
import { useDesktopPointer } from '@/components/design-system/use-desktop-pointer'
import { openRecordOf } from '@/components/entity/open-record-address'
import { queueRecordOf } from '@/components/entity/queue-address'
import { useRecordLink } from '@/components/entity/record-navigation-context'
import { Button } from '@/components/ui/button'
import type { NotificationItem } from '@/features/notifications/types'
import { formatDateTime } from '@/lib/format'
import { recordHref, recordOfHref, type RecordKind } from '@/lib/record-links'
import { cn } from '@/lib/utils'

// The bell's focus key. A record opened from a notification returns focus here: the row is gone with the closed panel.
export const NOTIFICATIONS_FOCUS = 'notifications'

export type NotificationPanelProps = {
  trigger: React.ReactElement
  open: boolean
  onOpenChange: (open: boolean) => void
  state: { kind: 'loading' } | { kind: 'error'; retry: () => void } | { kind: 'ready'; items: NotificationItem[] }
  // Where a notification leads for this reader (department kept for the Dekan); null when it leads nowhere.
  hrefFor: (item: NotificationItem) => string | null
  onPress: (item: NotificationItem) => void
  unreadCount: number
  onMarkAllRead: () => void
  markingAll: boolean
}

// The bell's list: a bottom sheet on the phone; from 1024 px a popover that opens under the bell, wherever the bell is
// (ADR-0016 madde 3), so it never carries screen coordinates. Both trap Escape and give focus back to the bell.
export function NotificationPanel(props: NotificationPanelProps) {
  // The one behaviour switch (ADR-0009): a mouse-driven wide window gets the popover; a finger on a 1024 px tablet keeps
  // the sheet. Unknown (server, first paint) draws the sheet's closed trigger, which looks the same.
  const desktop = useDesktopPointer() === true
  const { trigger, open, onOpenChange } = props

  if (desktop) {
    return (
      <Popover open={open} onOpenChange={(next) => onOpenChange(next)}>
        <PopoverTrigger render={trigger} />
        <PopoverContent
          data-part="notification-panel"
          side="bottom"
          align="start"
          sideOffset={SHELL_GAP_PX}
          collisionPadding={SHELL_GAP_PX}
          className="flex max-h-[min(40rem,var(--available-height))] w-[26rem] max-w-[calc(100vw-2*var(--shell-gap))] flex-col gap-3 px-5 py-4 text-ink outline-none surface-float"
        >
          <div data-part="sheet-header" className="flex shrink-0 items-center">
            <PopoverTitle className="min-w-0 flex-1 text-focus-title">Bildirimler</PopoverTitle>
          </div>
          <PanelBody {...props} />
        </PopoverContent>
      </Popover>
    )
  }

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Trigger asChild>{trigger}</DialogPrimitive.Trigger>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay data-part="scrim" className="ds-scrim fixed inset-0 z-50 bg-scrim" />
        <DialogPrimitive.Content
          data-part="notification-panel"
          aria-describedby={undefined}
          data-sheet=""
          className="ds-dialog fixed inset-x-0 bottom-0 z-50 flex max-h-[calc(100dvh-3rem)] flex-col gap-3 rounded-t-panel bg-surface pt-3 pr-(--edge-right) pb-[calc(1.5rem+var(--sheet-safe))] pl-(--edge-left) text-ink shadow-float outline-none"
        >
          {/* The sheet is not draggable, so it draws no handle; Kapat says how to leave (T07). */}
          <div data-part="sheet-header" className="flex shrink-0 items-center gap-2">
            <DialogPrimitive.Title className="min-w-0 flex-1 text-focus-title">Bildirimler</DialogPrimitive.Title>
            <DialogPrimitive.Close asChild>
              <Button type="button" variant="ghost" className="-mr-3 min-h-11 shrink-0 px-3 text-body">Kapat</Button>
            </DialogPrimitive.Close>
          </div>
          <PanelBody {...props} />
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}

function PanelBody({ state, hrefFor, onPress, unreadCount, onMarkAllRead, markingAll }: NotificationPanelProps) {
  const groups = state.kind === 'ready' ? groupNotifications(state.items) : []
  return (
    <>
      <div role="region" aria-label="Bildirim listesi" tabIndex={groups.length > 0 ? 0 : undefined} className="min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain focus-visible:-outline-offset-2">
        {state.kind === 'loading' && <ListSkeleton />}
        {state.kind === 'error' && <ErrorBlock message="Bildirimler alınamadı." onRetry={state.retry} />}
        {state.kind === 'ready' && groups.length === 0 && <EmptyLine text="Yeni bildiriminiz yok." />}
        {groups.map((group) => <Group key={group.label} group={group} hrefFor={hrefFor} onPress={onPress} />)}
      </div>
      {unreadCount > 0 && (
        <Button type="button" variant="secondary" className="max-w-full shrink-0 self-start whitespace-normal" onClick={onMarkAllRead} disabled={markingAll}>
          Tümünü okundu olarak işaretle
        </Button>
      )}
    </>
  )
}

function Group({ group, hrefFor, onPress }: { group: NotificationGroup } & Pick<NotificationPanelProps, 'hrefFor' | 'onPress'>): ReactNode {
  const id = useId()
  return (
    <section className="not-first:mt-4">
      <SectionLabel level={3} id={id} className="mb-1">{group.label}</SectionLabel>
      <ul aria-labelledby={id}>
        {group.items.map((item) => (
          <NotificationRow key={item.id} item={item} href={hrefFor(item)} onPress={onPress} />
        ))}
      </ul>
    </section>
  )
}

const recordKinds: RecordKind[] = ['task', 'exam', 'announcement', 'person']

function opensRecord(href: string | null, relatedId: string | null) {
  if (!href || !relatedId) return false
  const [path, search] = href.split('?')
  return recordKinds.some((kind) => recordHref(kind, relatedId) === path)
    || openRecordOf(search ?? '')?.id === relatedId
    || queueRecordOf(search ?? '') === relatedId
}

function NotificationRow({ item, href, onPress }: {
  item: NotificationItem
  href: string | null
  onPress: NotificationPanelProps['onPress']
}) {
  const messageId = useId()
  const messageRef = useRef<HTMLSpanElement>(null)
  const [expanded, setExpanded] = useState(false)
  const [clipped, setClipped] = useState(false)
  const canCollapse = opensRecord(href, item.relatedId)
  // A notice about a record opens it in the screen the bell was pressed on (ADR-0029 madde 1); other notices go to a screen.
  const linkTo = useRecordLink()
  const record = href ? recordOfHref(href) : null
  const recordLink = record ? linkTo(record, NOTIFICATIONS_FOCUS) : null
  const unread = !item.isRead

  useEffect(() => {
    const message = messageRef.current
    if (!message || !canCollapse || expanded) return
    const measure = () => setClipped(message.scrollHeight > message.clientHeight)
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    observer.observe(message)
    return () => observer.disconnect()
  }, [canCollapse, expanded, item.message])

  const body = (
    <>
      <span data-part="unread-dot" data-unread={unread} aria-hidden="true" className={cn('mt-[0.375rem] size-1.5 shrink-0 rounded-full bg-ink', !unread && 'invisible')} />
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="flex min-w-0 items-start justify-between gap-3">
          <span data-slot="title" className={cn('min-w-0 text-list-title wrap-anywhere', unread && 'font-semibold')}>
            {unread && <span className="sr-only">Okunmamış, </span>}
            {item.taskTitle || sentenceCase(item.title)}
          </span>
          <time dateTime={item.createdAt} className="max-w-1/2 shrink-0 text-end text-meta wrap-anywhere">
            {formatDateTime(item.createdAt, 'relative')}
          </time>
        </span>
        {item.taskTitle && <span className="text-meta wrap-anywhere">{sentenceCase(item.title)}</span>}
        <span id={messageId} ref={messageRef} data-slot="detail" className={cn('whitespace-pre-line text-meta wrap-anywhere', canCollapse && !expanded && 'line-clamp-2')}>
          {item.message}
        </span>
      </span>
    </>
  )

  const row = 'flex w-full min-w-0 items-start gap-2 rounded-control px-0.5 py-3 text-start'
  const target = cn(row, 'hover-instant hover:bg-surface-hover active:bg-surface-hover focus-visible:-outline-offset-2')

  return (
    <li className="border-b border-hairline last:border-transparent">
      {href ? <Link href={recordLink?.href ?? href} data-record-focus={recordLink?.['data-record-focus']} onClick={(event) => {
        recordLink?.onClick(event)
        onPress(item)
      }} className={target}>{body}</Link>
        : unread ? <button type="button" onClick={() => onPress(item)} className={target}>{body}</button>
        : <div className={row}>{body}</div>}
      {canCollapse && (clipped || expanded) && (
        <Button type="button" variant="link" size="sm" className="ms-1" aria-controls={messageId} aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
          {expanded ? 'Daha az göster' : 'Devamını oku'}
        </Button>
      )}
    </li>
  )
}
