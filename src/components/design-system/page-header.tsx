import type { ReactNode } from 'react'

// Every screen opens with this, drawn before its data arrives (DESIGN.md). Title → first item is 24px (brief §9.2).
// `meta` is one muted line under the title (what the page covers). Actions sit beside the title and wrap under it on a narrow phone; at most one of them is a filled primary button.
export function PageHeader({ title, meta, actions }: { title: string; meta?: string; actions?: ReactNode }) {
  return (
    // Desktop (ADR-0013): the panel's sticky head row (--panel-head), title small on the left, actions on the right; -mt-6 takes
    // back the panel's top padding and -top-6 lets it stick at the panel's edge, not under the padding. Phone: the page title with its line under it.
    <header className="mb-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-3 lg:sticky lg:-top-6 lg:z-10 lg:-mx-8 lg:-mt-6 lg:h-(--panel-head) lg:flex-nowrap lg:bg-canvas lg:px-8">
      <div className="flex min-w-0 flex-col gap-1 lg:flex-row lg:items-baseline lg:gap-2">
        {/* Screens move focus here when what had it is gone (a closed dialog, rows that left); not a control, so no ring,
            as on RecordGrid's heading. */}
        <h1 className="text-page-title text-balance focus-visible:outline-none lg:text-list-title lg:whitespace-nowrap">{title}</h1>
        {meta && <p className="text-meta lg:truncate">{meta}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 lg:shrink-0 lg:flex-nowrap">{actions}</div>}
    </header>
  )
}
