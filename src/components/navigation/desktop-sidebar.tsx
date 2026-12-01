'use client'

import { usePathname } from 'next/navigation'
import { NavItem } from '@/components/design-system/nav-item'
import { portalHref, useOptionalPortalContext } from '@/components/app-shell/portal-context'
import { getSidebarSections, isCurrentPath, roleLabel } from '@/components/navigation/nav-config'
import { navigationIcons } from '@/components/navigation/navigation-icons'
import { usePendingApprovalCount } from '@/components/navigation/use-pending-approval-count'
import type { PortalSessionUser } from '@/lib/auth/session-repository'

export function DesktopSidebar({ user }: { user: PortalSessionUser }) {
  const pathname = usePathname()
  const department = useOptionalPortalContext()?.department ?? user.department
  const pending = usePendingApprovalCount(user, department)

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 border-r border-hairline bg-surface-sunken text-ink lg:flex lg:flex-col">
      <p className="flex h-12 shrink-0 items-center px-5 text-list-title font-semibold">İTÜ DF Ar.Gör Portalı</p>

      <nav aria-label="Ana navigasyon" className="flex-1 overflow-y-auto px-3 py-2">
        {getSidebarSections(user).map((section) => (
          // A group, not a region: a page may have its own "Yönetim" region (the "Diğer" page), and landmark names must differ.
          <div key={section.label ?? 'work'} role="group" aria-labelledby={section.label ? 'nav-yonetim' : undefined} className={section.label ? 'mt-6' : undefined}>
            {section.label && <h2 id="nav-yonetim" className="px-2 pb-1 text-section-label text-ink-muted">{section.label}</h2>}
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

      <div className="border-t border-hairline px-5 py-3">
        <p className="truncate text-list-title">{user.name}</p>
        <p className="text-meta text-ink-muted">{roleLabel(user.role)}</p>
      </div>
    </aside>
  )
}
