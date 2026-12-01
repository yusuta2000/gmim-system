'use client'

import * as DialogPrimitive from '@radix-ui/react-dialog'
import { EmptyLine, ErrorBlock, ListSkeleton, Row } from '@/components/design-system'
import { Button } from '@/components/ui/button'
import type { NotificationItem } from '@/features/notifications/types'
import { formatDateTime } from '@/lib/format'

export type NotificationPanelProps = {
  trigger: React.ReactNode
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

// The bell's list (brief §2, Linear "Inbox"): a bottom sheet on the phone, a panel under the top bar from 1024 px.
// Every notification is a Row; pressing one opens the record it is about and reads it. Same Radix dialog shell as
// DecisionDialog (focus trap, Escape, focus back to the bell); the sheet animations are the shared ds-dialog ones.
export function NotificationPanel({ trigger, open, onOpenChange, state, hrefFor, onPress, unreadCount, onMarkAllRead, markingAll }: NotificationPanelProps) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Trigger asChild>{trigger}</DialogPrimitive.Trigger>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay data-part="scrim" className="ds-scrim fixed inset-0 z-50 bg-scrim lg:bg-transparent" />
        <DialogPrimitive.Content
          data-part="notification-panel"
          aria-describedby={undefined}
          className="ds-dialog fixed inset-x-0 bottom-0 z-50 flex max-h-[calc(100dvh-3rem)] flex-col gap-3 rounded-t-panel bg-surface px-5 pt-2 pb-[calc(1.5rem+env(safe-area-inset-bottom))] text-ink shadow-float outline-none lg:inset-x-auto lg:top-14 lg:right-3 lg:bottom-auto lg:max-h-[calc(100dvh-5rem)] lg:w-[26rem] lg:max-w-[calc(100vw-1.5rem)] lg:rounded-panel lg:border lg:border-hairline lg:px-5 lg:py-4"
        >
          <div aria-hidden="true" className="mx-auto h-1 w-9 shrink-0 rounded-tag bg-hairline-strong lg:hidden" />
          <DialogPrimitive.Title className="text-focus-title">Bildirimler</DialogPrimitive.Title>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
            {state.kind === 'loading' && <ListSkeleton />}
            {state.kind === 'error' && <ErrorBlock message="Bildirimler alınamadı." onRetry={state.retry} />}
            {state.kind === 'ready' && state.items.length === 0 && <EmptyLine text="Yeni bildiriminiz yok." />}
            {state.kind === 'ready' && state.items.length > 0 && (
              <ul aria-label="Bildirim listesi">
                {state.items.map((item) => {
                  const href = hrefFor(item)
                  return (
                    <Row
                      key={item.id}
                      title={item.title}
                      meta={item.message}
                      value={formatDateTime(item.createdAt, 'relative')}
                      numericValue={false}
                      unread={!item.isRead}
                      href={href ?? undefined}
                      onClick={href || !item.isRead ? () => onPress(item) : undefined}
                    />
                  )
                })}
              </ul>
            )}
          </div>
          {unreadCount > 0 && (
            <Button type="button" variant="secondary" className="shrink-0 self-start" onClick={onMarkAllRead} disabled={markingAll}>
              Tümünü okundu işaretle
            </Button>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}
