import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { phoneBarSlot } from '@/components/design-system/phone-bar'

// Every screen opens with this, drawn before its data arrives (DESIGN.md). Title → first item is 24px (brief §9.2).
// `meta` is one muted line under the title (what the page covers). Actions sit beside the title and wrap under it on a narrow phone; at most one of them is a filled primary button.
// `view` is the desktop view row (ADR-0017 kart 2): tabs on the left, search and filter on the right, a second 44 px line
// in the same sticky header. Desktop only: a screen passes it only when the desktop layout is on.
// `back` is the way back of a screen reached by a command from another one (ADR-0029 madde 5, "‹ Gelen kutusu"): in
// the head row before the title on a desktop, as on a record page; a line of its own above the rest on a phone.
export function PageHeader({ title, meta, actions, view, back }: { title: string; meta?: string; actions?: ReactNode; view?: ReactNode; back?: ReactNode }) {
  const head = (
    <>
      <div className="flex min-w-0 flex-col gap-1 max-lg:contents lg:flex-row lg:items-baseline lg:gap-2 lg:has-[[data-part=screen-back]>a]:items-center">
        {back && <div data-part="screen-back" className="empty:hidden max-lg:basis-full lg:contents">{back}</div>}
        {/* Screens move focus here when what had it is gone (a closed dialog, rows that left); not a control, so no ring,
            as on RecordGrid's heading. */}
        {/* Phone: the title sits in the top bar, between the account (left) and the bell and pencil (right); a landscape
            phone (short), whose bar scrolls away, keeps it in the page in the same bar-title role. */}
        <h1 className={cn("text-page-title text-balance focus-visible:outline-none max-lg:block max-lg:truncate max-lg:text-bar-title max-lg:leading-14 lg:text-list-title lg:whitespace-nowrap", phoneBarSlot)}>{title}</h1>
        {meta && <p className="text-meta lg:truncate">{meta}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 lg:shrink-0 lg:flex-nowrap">{actions}</div>}
    </>
  )

  if (view) {
    return (
      <header className="sticky -top-6 z-10 -mx-8 -mt-6 mb-2 flex flex-col bg-canvas px-8">
        <div className="flex h-(--panel-head) items-center justify-between gap-x-4">{head}</div>
        <div data-part="view-row" className="flex h-(--panel-head) min-w-0 items-center justify-between gap-3">{view}</div>
      </header>
    )
  }

  return (
    // Desktop (ADR-0013): the panel's sticky head row (--panel-head), title small on the left, actions on the right; -mt-6 takes
    // back the panel's top padding and -top-6 lets it stick at the panel's edge, not under the padding. Phone: the title moves
    // into the top bar (below); what stays here is the meta line and the actions.
    <header className={cn("mb-6 flex flex-wrap items-center justify-between max-lg:justify-start gap-x-4 gap-y-3 lg:sticky lg:-top-6 lg:z-10 lg:-mx-8 lg:-mt-6 lg:h-(--panel-head) lg:flex-nowrap lg:bg-canvas lg:px-8", !meta && !actions && "max-lg:mb-0")}>
      {head}
    </header>
  )
}
