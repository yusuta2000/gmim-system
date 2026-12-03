'use client'

import { useRef } from 'react'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { ActionButtons, type Action } from './action-bar'

export type DecisionDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: string
  // A field the decision needs (a reason, a choice). Without it the dialog only asks to confirm, and is an alertdialog.
  children?: React.ReactNode
  // The foot: Vazgeç (only closes) and the decision. `danger` is for an irreversible action: the one place the danger
  // colour appears. Leave it out for content with no decision of its own (help, a form that draws its own send button):
  // then there is no foot and a visible Kapat sits in the header.
  actions?: { primary: Action; danger?: boolean; cancelLabel?: string }
  // Where focus goes when the opener is gone by the time the dialog closes (a deleted row). Default: the page heading.
  returnFocus?: () => HTMLElement | null
  // Radix hears Escape before anything inside the dialog. A layer inside that owns Escape (an open list) calls
  // `event.preventDefault()` here and closes itself; the dialog then stays open.
  onEscapeKeyDown?: (event: KeyboardEvent) => void
}

// Never leave focus on body: a screen reader would restart from the top of the page.
export function pageHeading(): HTMLElement | null {
  const heading = document.querySelector<HTMLElement>('main h1') ?? document.querySelector<HTMLElement>('main')
  if (heading && !heading.hasAttribute('tabindex')) heading.tabIndex = -1
  return heading
}

// Canvas: the small decision (reject reason, delete confirmation, filter). One part, two shapes by CSS: a bottom sheet on
// the phone, a centred 480 px dialog from 1024 px (brief §2). On the phone the sheet has three parts (ADR-0009 item 4):
// the header stays, the body scrolls on its own, the foot with the decision stays above the home indicator, and the
// whole sheet rides on the keyboard (--keyboard-inset, keyboard-inset.ts). From 1024 px the parts are plain blocks in
// one scrolling dialog, as before. Radix gives the focus trap, Escape, outside press and focus return today; when
// @ui-sdk/react lands (spec §5 decision 8) only this body changes. data-sheet: notice.tsx moves notices above it.
// Where focus goes when a window opens and closes, shared by every window built on Radix Dialog (DecisionDialog, the
// new-task window). Screens open windows from their own buttons, not a Radix trigger, so Radix would drop focus on the
// body when one closes: it goes back to the opener, else `returnFocus`, else the page heading. `initial` picks the field
// that takes focus on open; without it Radix focuses the first focusable element.
export function useDialogFocus({ initial, returnFocus }: { initial?: () => HTMLElement | null | undefined; returnFocus?: () => HTMLElement | null | undefined } = {}) {
  const opener = useRef<HTMLElement | null>(null)
  return {
    onOpenAutoFocus: (event: Event) => {
      opener.current = document.activeElement as HTMLElement | null
      const first = initial?.()
      if (!first) return
      event.preventDefault()
      first.focus()
    },
    onCloseAutoFocus: (event: Event) => {
      // Safari does not focus a clicked button, so the "opener" can be body: treat that as no opener.
      const kept = opener.current?.isConnected && opener.current !== document.body ? opener.current : null
      const target = kept ?? returnFocus?.() ?? pageHeading()
      if (!target) return
      event.preventDefault()
      target.focus()
    },
  }
}

export function DecisionDialog({ open, onOpenChange, title, description, children, actions, returnFocus, onEscapeKeyDown }: DecisionDialogProps) {
  const busy = !!actions?.primary.pending
  // While the request runs the dialog cannot be dismissed: the result must land where the person is looking (invariant 11).
  const change = (next: boolean) => { if (next || !busy) onOpenChange(next) }
  const focus = useDialogFocus({ returnFocus })
  const cancel: Action = { label: actions?.cancelLabel ?? 'Vazgeç', onClick: () => change(false) }

  return (
    <DialogPrimitive.Root open={open} onOpenChange={change}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay data-part="scrim" className="ds-scrim fixed inset-0 z-50 bg-scrim" />
        <DialogPrimitive.Content
          data-part="decision-dialog"
          data-sheet=""
          role={children ? 'dialog' : 'alertdialog'}
          {...(description ? {} : { 'aria-describedby': undefined })}
          onEscapeKeyDown={onEscapeKeyDown}
          {...focus}
          className="ds-dialog fixed inset-x-0 bottom-(--keyboard-inset) z-50 flex max-h-[calc(100dvh-3rem-var(--keyboard-inset))] flex-col overflow-hidden rounded-t-panel bg-surface text-ink shadow-float outline-none lg:inset-x-auto lg:top-1/2 lg:bottom-auto lg:left-1/2 lg:max-h-[calc(100dvh-3rem)] lg:w-[30rem] lg:max-w-[calc(100vw-3rem)] lg:-translate-x-1/2 lg:-translate-y-1/2 lg:gap-4 lg:overflow-y-auto lg:overscroll-contain lg:surface-float lg:p-6"
        >
          <div data-part="dialog-header" className="flex shrink-0 items-start gap-2 pt-5 pr-(--edge-right) pb-3 pl-(--edge-left) lg:p-0">
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <DialogPrimitive.Title className="text-focus-title">{title}</DialogPrimitive.Title>
              {description && <DialogPrimitive.Description className="text-meta">{description}</DialogPrimitive.Description>}
            </div>
            {!actions && (
              <DialogPrimitive.Close asChild>
                <Button type="button" variant="ghost" className="-my-2 -mr-3 min-h-11 shrink-0 px-3 text-body lg:not-any-pointer-coarse:min-h-8">
                  Kapat
                </Button>
              </DialogPrimitive.Close>
            )}
          </div>
          {children && (
            <div
              data-part="dialog-body"
              className={cn(
                'flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain pt-1 pr-(--edge-right) pb-4 pl-(--edge-left) lg:flex-none lg:overflow-visible lg:p-0',
                !actions && 'pb-[calc(1.5rem+var(--sheet-safe))]',
              )}
            >
              {children}
            </div>
          )}
          {actions && (
            <div data-part="dialog-footer" className="shrink-0 border-t border-hairline pt-3 pr-(--edge-right) pb-[calc(1rem+var(--sheet-safe))] pl-(--edge-left) lg:border-0 lg:p-0">
              <ActionButtons secondary={cancel} primary={actions.primary} danger={actions.danger} className="lg:justify-end" />
            </div>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}
