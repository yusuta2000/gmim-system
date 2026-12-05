'use client'

import { usePathname } from 'next/navigation'
import { NavItem } from '@/components/design-system/nav-item'
import { SectionLabel } from '@/components/design-system/section-label'
import { portalHref, useOptionalPortalContext } from '@/components/app-shell/portal-context'
import { getSidebarSections, isCurrentPath, navigationPath } from '@/components/navigation/nav-config'
import { navigationIcons } from '@/components/navigation/navigation-icons'
import { usePendingApprovalCount } from '@/components/navigation/use-pending-approval-count'
import type { PortalSessionUser } from '@/lib/auth/session-repository'

export function DesktopSidebar({ user }: { user: PortalSessionUser }) {
  const pathname = navigationPath(usePathname(), user)
  const department = useOptionalPortalContext()?.department ?? user.department
  const pending = usePendingApprovalCount(user, department)

  return (
    // The account, bell and pencil row sits over the top (the shell's header, ADR-0016); the list starts below it.
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-(--sidebar-w) pt-[calc(var(--shell-gap)+var(--panel-head))] text-ink lg:flex lg:flex-col">

      <nav aria-label="Ana navigasyon" className="flex-1 overflow-y-auto px-3 py-2">
        {getSidebarSections(user).map((section) => (
          // A group, not a region: a page may have its own "Yönetim" region (the "Diğer" page), and landmark names must differ.
          <div key={section.label ?? 'work'} role="group" aria-labelledby={section.label ? 'nav-yonetim' : undefined} className={section.label ? 'mt-6' : undefined}>
            {section.label && <SectionLabel id="nav-yonetim" className="px-2 pb-1">{section.label}</SectionLabel>}
            <ul className="space-y-0.5">
              {section.items.map((item) => (
                <li key={item.id} className="flex">
                  <NavItem
                    icon={navigationIcons[item.icon]}
                    label={item.label}
                    href={portalHref(item.href, user, department)}
                    selected={isCurrentPath(pathname, item.href)}
                    count={item.id === 'approvals' ? pending : undefined}
                  />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
    </aside>
  )
}
