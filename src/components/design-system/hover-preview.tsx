'use client'

import { useId, useState } from 'react'
import * as HoverCardPrimitive from '@radix-ui/react-hover-card'
import { useDesktopPointer } from './use-desktop-pointer'

// Canvas: the preview card over a linked name (brief §2, critique 5b). Desktop mouse only: on a phone or a tablet finger
// the link just goes to the record. Supplemental only: everything in it is also on the record the link opens.
// `trigger` is a link that forwards its ref; pressing it still navigates. Radix gives the delays, the hover bridge and
// Escape today; when @ui-sdk/react lands (spec §5 decision 8) only this body changes.
export function HoverPreview({ trigger, children }: { trigger: React.ReactElement; children: React.ReactNode }) {
  const desktop = useDesktopPointer()
  const [open, setOpen] = useState(false)
  const id = useId()
  if (!desktop) return trigger

  return (
    <HoverCardPrimitive.Root open={open} onOpenChange={setOpen} openDelay={400} closeDelay={150}>
      {/* A link announced as "collapsed" suggests Enter expands it, but Enter navigates: describe it, never aria-expanded. */}
      <HoverCardPrimitive.Trigger asChild aria-describedby={open ? id : undefined}>
        {trigger}
      </HoverCardPrimitive.Trigger>
      <HoverCardPrimitive.Portal>
        <HoverCardPrimitive.Content
          id={id}
          role="tooltip"
          data-part="hover-preview"
          align="start"
          sideOffset={6}
          collisionPadding={16}
          className="ds-preview z-50 flex w-70 flex-col gap-1 rounded-panel border border-hairline bg-surface p-4 text-body text-ink shadow-float"
        >
          {children}
        </HoverCardPrimitive.Content>
      </HoverCardPrimitive.Portal>
    </HoverCardPrimitive.Root>
  )
}
