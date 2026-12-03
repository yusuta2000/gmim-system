'use client'

import { useId, type ReactNode } from 'react'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from '@ui-sdk/react/popover'
import { EmptyLine, ErrorBlock, ListSkeleton, Row } from '@/components/design-system'
import { SectionLabel } from '@/components/design-system/section-label'
import { groupNotifications, sentenceCase, type NotificationGroup } from '@/components/app-shell/notification-list'
import { SHELL_GAP_PX } from '@/components/app-shell/shell-geometry'
import { useDesktopPointer } from '@/components/design-system/use-desktop-pointer'
import { Button } from '@/components/ui/button'
import type { NotificationItem } from '@/features/notifications/types'
import { formatDateTime } from '@/lib/format'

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
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        {state.kind === 'loading' && <ListSkeleton />}
        {state.kind === 'error' && <ErrorBlock message="Bildirimler alınamadı." onRetry={state.retry} />}
        {state.kind === 'ready' && groups.length === 0 && <EmptyLine text="Yeni bildiriminiz yok." />}
        {groups.map((group) => <Group key={group.label} group={group} hrefFor={hrefFor} onPress={onPress} />)}
      </div>
      {unreadCount > 0 && (
        <Button type="button" variant="secondary" className="shrink-0 self-start" onClick={onMarkAllRead} disabled={markingAll}>
          Tümünü okundu işaretle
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
        {group.items.map((item) => {
          const href = hrefFor(item)
          return (
            <Row
              key={item.id}
              title={sentenceCase(item.title)}
              // A linked row cuts the message to one line and its record holds the rest; a row that leads nowhere shows it whole.
              meta={href ? item.message : undefined}
              detail={href ? undefined : item.message}
              value={formatDateTime(item.createdAt, 'relative')}
              unread={!item.isRead}
              href={href ?? undefined}
              onClick={href || !item.isRead ? () => onPress(item) : undefined}
            />
          )
        })}
      </ul>
    </section>
  )
}
