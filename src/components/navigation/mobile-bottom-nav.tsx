'use client'

import { usePathname } from 'next/navigation'
import { NavItem } from '@/components/design-system/nav-item'
import { portalHref, useOptionalPortalContext } from '@/components/app-shell/portal-context'
import { getMoreItems, getPhoneTabs, isCurrentPath, navigationPath } from '@/components/navigation/nav-config'
import { navigationIcons } from '@/components/navigation/navigation-icons'
import { usePendingApprovalCount } from '@/components/navigation/use-pending-approval-count'
import type { SessionUser } from '@/lib/auth/session-repository'

// Five tabs below 1024px (ADR-0006 item 7). A manager's "Diğer" stays selected on every page it lists. Hidden while the
// keyboard is open, and on a short screen under a record's action bar (globals.css, phone-tabs; ADR-0009).
export function MobileBottomNav({ user }: { user: SessionUser }) {
  const pathname = navigationPath(usePathname(), user)
  const department = useOptionalPortalContext()?.department ?? user.department
  const pending = usePendingApprovalCount(user, department)
  const onMorePage = getMoreItems(user).some((item) => isCurrentPath(pathname, item.href))

  return (
    <nav
      aria-label="Mobil navigasyon"
      data-part="phone-tabs"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-hairline bg-surface pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] lg:hidden"
    >
      <ul className="mx-auto flex max-w-md px-1 py-1">
        {getPhoneTabs(user).map((tab) => (
          <li key={tab.id} className="flex min-w-0 flex-1">
            <NavItem
              icon={navigationIcons[tab.icon]}
              label={tab.label}
              href={portalHref(tab.href, user, department)}
              selected={isCurrentPath(pathname, tab.href) || (tab.id === 'more' && onMorePage)}
              count={tab.id === 'approvals' ? pending : undefined}
            />
          </li>
        ))}
      </ul>
    </nav>
  )
}
