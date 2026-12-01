import type { ReactNode } from 'react'

// Every screen opens with this, drawn before its data arrives (DESIGN.md). Title → first item is 24px (brief §9.2).
// `meta` is one muted line under the title (what the page covers). Actions sit beside the title and wrap under it on a narrow phone; at most one of them is a filled primary button.
export function PageHeader({ title, meta, actions }: { title: string; meta?: string; actions?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
      <div className="flex min-w-0 flex-col gap-1">
        {/* Screens move focus here when what had it is gone (a closed dialog, rows that left); not a control, so no ring,
            as on RecordGrid's heading. */}
        <h1 className="text-page-title text-balance text-ink focus-visible:outline-none">{title}</h1>
        {meta && <p className="text-meta text-ink-muted">{meta}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  )
}
