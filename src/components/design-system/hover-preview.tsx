'use client'

import { useId, useState } from 'react'
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/ui/hover-card'
import { useDesktopPointer } from './use-desktop-pointer'

// Canvas: the preview card over a linked name (brief §2, critique 5b). Desktop mouse only: on a phone or a tablet finger
// the link just goes to the record. Supplemental only: everything in it is also on the record the link opens.
// `trigger` is a link that forwards its ref; pressing it still navigates. The hover-card adapter (@ui-sdk/react, ADR-0004)
// gives the delays, the hover bridge and Escape. 360 px, opening from the name (DESIGN.md "Önizleme kartı").
export function HoverPreview({ trigger, children }: { trigger: React.ReactElement; children: React.ReactNode }) {
  const desktop = useDesktopPointer()
  const [open, setOpen] = useState(false)
  const id = useId()
  if (!desktop) return trigger
  // One Escape closes one layer: the open card closes and marks it handled, so a Peek under it stays
  // (record-container.tsx). ui-sdk skips an Escape already marked, so the card closes itself here.
  const claimEscape = (event: React.KeyboardEvent) => {
    if (!open || event.key !== 'Escape') return
    event.preventDefault()
    setOpen(false)
  }

  return (
    <HoverCard open={open} onOpenChange={setOpen} delay={400} closeDelay={150}>
      {/* A link announced as "collapsed" suggests Enter expands it, but Enter navigates: describe it, never aria-expanded. */}
      <HoverCardTrigger render={trigger} aria-describedby={open ? id : undefined} onKeyDown={claimEscape} />
      <HoverCardContent
        id={id}
        role="tooltip"
        data-part="hover-preview"
        align="start"
        sideOffset={6}
        collisionPadding={16}
        onKeyDown={claimEscape}
        className="ds-preview flex w-(--preview-w) flex-col gap-1 surface-float p-4 text-body"
      >
        {children}
      </HoverCardContent>
    </HoverCard>
  )
}
