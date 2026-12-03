'use client'

import Link from 'next/link'
import type { LucideIcon } from 'lucide-react'
import { useOptionalPortalContext } from '@/components/app-shell/portal-context'
import { useRoutePrefetch } from '@/components/navigation/use-route-prefetch'
import { cn } from '@/lib/utils'

export type NavItemProps = {
  icon: LucideIcon
  label: string
  href: string
  selected: boolean
  count?: number
}

// Canvas part NavOge. One component for both devices: below 1024px it is a tab (icon over label, 44px target),
// from 1024px a sidebar row (icon beside label, --control-h tall). Selected sits on hairline, one step darker than the
// surface-hover a pointer leaves on its neighbours, so the two never read alike. Selected text is
// the department ink. Switching tabs does not animate (brief 2).
export function NavItem({ icon: Icon, label, href, selected, count }: NavItemProps) {
  const portal = useOptionalPortalContext()
  const prefetch = useRoutePrefetch(portal?.user, portal?.department ?? portal?.user.department)
  const shown = count && count > 0 ? (count > 99 ? '99+' : String(count)) : null

  return (
    <Link
      href={href}
      aria-current={selected ? 'page' : undefined}
      {...prefetch(href)}
      className={cn(
        'pressable flex min-h-(--control-h) min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-control px-0.5 py-1 text-ink-muted',
        'lg:flex-row lg:justify-start lg:gap-2 lg:px-2 lg:py-0',
        'hover:text-ink lg:hover:bg-surface-hover',
        selected && 'text-dept-ink hover:text-dept-ink lg:bg-surface-selected lg:hover:bg-surface-selected',
      )}
    >
      <span className="flex items-center gap-0.5 lg:contents">
        <Icon aria-hidden="true" strokeWidth={1.75} className="size-5 shrink-0 lg:size-4.5" />
        {shown && <span aria-hidden="true" className="text-meta lg:order-last lg:ml-auto">{shown}</span>}
      </span>
      {/* The roles set size and weight; text-inherit (again at lg, after the lg role) keeps the link's own colour: muted, ink on hover, department ink when selected. Selected is one step heavier. */}
      <span className={cn('max-w-full truncate text-inherit text-section-label lg:flex-1 lg:text-list-title lg:text-inherit', selected && 'font-semibold')}>
        {label}
      </span>
      {shown && <span className="sr-only">{`${count} bekliyor`}</span>}
    </Link>
  )
}
