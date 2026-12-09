'use client'

import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import { PageHeader } from '@/components/design-system/page-header'
import { SectionLabel } from '@/components/design-system/section-label'
import { portalHref, useOptionalPortalContext } from '@/components/app-shell/portal-context'
import { getMoreItems, getSidebarSections, roleLabel } from '@/components/navigation/nav-config'
import { shownRole } from '@/lib/authorization/roles'
import { navigationIcons } from '@/components/navigation/navigation-icons'
import { useRoutePrefetch } from '@/components/navigation/use-route-prefetch'
import type { PortalSessionUser } from '@/lib/auth/session-repository'

// "Diğer": every place the manager's tab bar leaves out, grouped as in the sidebar, then the account.
export function MoreList({ user }: { user: PortalSessionUser }) {
  const department = useOptionalPortalContext()?.department ?? user.department
  const prefetch = useRoutePrefetch(user, department)
  const more = new Set(getMoreItems(user).map((item) => item.href))
  const sections = getSidebarSections(user)
    .map((section) => ({ ...section, items: section.items.filter((item) => more.has(item.href)) }))
    .filter((section) => section.items.length > 0)

  return (
    <div>
      <PageHeader title="Diğer" />
      {sections.map((section) => (
        <section key={section.label ?? 'work'} aria-label={section.label ?? undefined} className="mt-6 first-of-type:mt-0">
          {section.label && <SectionLabel className="mb-1">{section.label}</SectionLabel>}
          <ul>
            {section.items.map((item) => {
              const Icon = navigationIcons[item.icon]
              return (
                <li key={item.id} className="border-b border-hairline last:border-b-0">
                  <Link
                    href={portalHref(item.href, user, department)}
                    {...prefetch(item.href)}
                    className="pressable -mx-2 flex min-h-14 items-center gap-3 rounded-control px-2 text-ink hover:bg-surface-hover"
                  >
                    <Icon aria-hidden="true" strokeWidth={1.75} className="size-5 shrink-0 text-ink-muted" />
                    <span className="min-w-0 flex-1 truncate text-list-title">{item.label}</span>
                    <ChevronRight aria-hidden="true" strokeWidth={1.75} className="size-4 shrink-0 text-ink-muted" />
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
      <section aria-label="Hesap" className="mt-8">
        <SectionLabel className="mb-1">Hesap</SectionLabel>
        <Link
          href={portalHref('/account', user, department)}
          {...prefetch('/account')}
          className="pressable -mx-2 flex min-h-14 items-center gap-3 rounded-control px-2 text-ink hover:bg-surface-hover"
        >
          <span className="min-w-0 flex-1">
            <span className="block truncate text-list-title">{user.name}</span>
            <span className="block text-meta">{roleLabel(shownRole(user.role, user.id))}</span>
          </span>
          <ChevronRight aria-hidden="true" strokeWidth={1.75} className="size-4 shrink-0 text-ink-muted" />
        </Link>
      </section>
    </div>
  )
}
