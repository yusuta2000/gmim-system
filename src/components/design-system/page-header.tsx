import type { ReactNode } from 'react'

// Every screen opens with this, drawn before its data arrives (DESIGN.md). Title → first item is 24px (brief §9.2).
// Actions sit beside the title and wrap under it on a narrow phone; at most one of them is a filled primary button.
export function PageHeader({ title, actions }: { title: string; actions?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
      <h1 className="min-w-0 text-page-title text-balance text-ink">{title}</h1>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  )
}
