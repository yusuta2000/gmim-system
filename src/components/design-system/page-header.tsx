import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { phoneBarSlot } from '@/components/design-system/phone-bar'

// Every screen opens with this, drawn before its data arrives (DESIGN.md). Title → first item is 24px (brief §9.2).
// `meta` is one muted line under the title (what the page covers). Actions sit beside the title and wrap under it on a narrow phone; at most one of them is a filled primary button.
export function PageHeader({ title, meta, actions }: { title: string; meta?: string; actions?: ReactNode }) {
  return (
    // Desktop (ADR-0013): the panel's sticky head row (--panel-head), title small on the left, actions on the right; -mt-6 takes
    // back the panel's top padding and -top-6 lets it stick at the panel's edge, not under the padding. Phone: the title moves
    // into the top bar (below); what stays here is the meta line and the actions.
    <header className={cn("mb-6 flex flex-wrap items-center justify-between max-lg:justify-start gap-x-4 gap-y-3 lg:sticky lg:-top-6 lg:z-10 lg:-mx-8 lg:-mt-6 lg:h-(--panel-head) lg:flex-nowrap lg:bg-canvas lg:px-8", !meta && !actions && "max-lg:mb-0")}>
      <div className="flex min-w-0 flex-col gap-1 max-lg:contents lg:flex-row lg:items-baseline lg:gap-2">
        {/* Screens move focus here when what had it is gone (a closed dialog, rows that left); not a control, so no ring,
            as on RecordGrid's heading. */}
        {/* Phone: the title sits in the top bar, between the account (left) and the bell and pencil (right); a landscape
            phone (short), whose bar scrolls away, keeps it in the page. */}
        <h1 className={cn("text-page-title text-balance focus-visible:outline-none max-lg:block max-lg:truncate max-lg:text-key-value max-lg:leading-14 short:text-page-title lg:text-list-title lg:whitespace-nowrap", phoneBarSlot)}>{title}</h1>
        {meta && <p className="text-meta lg:truncate">{meta}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 lg:shrink-0 lg:flex-nowrap">{actions}</div>}
    </header>
  )
}
