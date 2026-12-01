'use client'

import { useRef } from 'react'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import { ActionButtons, type Action } from './action-bar'

export type DecisionDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: string
  // A field the decision needs (a reason, a choice). Without it the dialog only asks to confirm, and is an alertdialog.
  children?: React.ReactNode
  // Vazgeç is always there and only closes. `danger` is for an irreversible action: the one place the danger colour appears.
  actions: { primary: Action; danger?: boolean; cancelLabel?: string }
  // Where focus goes when the opener is gone by the time the dialog closes (a deleted row). Default: the page heading.
  returnFocus?: () => HTMLElement | null
}

// Never leave focus on body: a screen reader would restart from the top of the page.
export function pageHeading(): HTMLElement | null {
  const heading = document.querySelector<HTMLElement>('main h1') ?? document.querySelector<HTMLElement>('main')
  if (heading && !heading.hasAttribute('tabindex')) heading.tabIndex = -1
  return heading
}

// Canvas: the small decision (reject reason, delete confirmation, filter). One part, two shapes by CSS: a bottom sheet on
// the phone, a centred 480 px dialog from 1024 px (brief §2). Radix gives the focus trap, Escape, outside press and focus
// return today; when @ui-sdk/react lands (spec §5 decision 8) only this body changes.
export function DecisionDialog({ open, onOpenChange, title, description, children, actions, returnFocus }: DecisionDialogProps) {
  const busy = !!actions.primary.pending
  // While the request runs the dialog cannot be dismissed: the result must land where the person is looking (invariant 11).
  const change = (next: boolean) => { if (next || !busy) onOpenChange(next) }
  // Screens open this from their own buttons, not a Radix trigger, so Radix would drop focus on the body when it closes.
  const opener = useRef<HTMLElement | null>(null)
  const cancel: Action = { label: actions.cancelLabel ?? 'Vazgeç', onClick: () => change(false) }

  return (
    <DialogPrimitive.Root open={open} onOpenChange={change}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay data-part="scrim" className="ds-scrim fixed inset-0 z-50 bg-scrim" />
        <DialogPrimitive.Content
          data-part="decision-dialog"
          role={children ? 'dialog' : 'alertdialog'}
          {...(description ? {} : { 'aria-describedby': undefined })}
          onOpenAutoFocus={() => { opener.current = document.activeElement as HTMLElement | null }}
          onCloseAutoFocus={(event) => {
            // Safari does not focus a clicked button, so the "opener" can be body: treat that as no opener.
            const kept = opener.current?.isConnected && opener.current !== document.body ? opener.current : null
            const target = kept ?? returnFocus?.() ?? pageHeading()
            if (!target) return
            event.preventDefault()
            target.focus()
          }}
          className="ds-dialog fixed inset-x-0 bottom-0 z-50 flex max-h-[calc(100dvh-3rem)] flex-col gap-4 overflow-y-auto overscroll-contain rounded-t-panel bg-surface px-5 pt-2 pb-[calc(1.5rem+env(safe-area-inset-bottom))] text-ink shadow-float outline-none lg:inset-x-auto lg:top-1/2 lg:bottom-auto lg:left-1/2 lg:w-[30rem] lg:max-w-[calc(100vw-3rem)] lg:-translate-x-1/2 lg:-translate-y-1/2 lg:rounded-panel lg:border lg:border-hairline lg:p-6"
        >
          <div aria-hidden="true" className="mx-auto h-1 w-9 shrink-0 rounded-tag bg-hairline-strong lg:hidden" />
          <div className="flex flex-col gap-1">
            <DialogPrimitive.Title className="text-focus-title">{title}</DialogPrimitive.Title>
            {description && <DialogPrimitive.Description className="text-meta text-ink-muted">{description}</DialogPrimitive.Description>}
          </div>
          {children}
          <ActionButtons secondary={cancel} primary={actions.primary} danger={actions.danger} className="lg:justify-end" />
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}
