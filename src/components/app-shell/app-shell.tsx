'use client'

import { useEffect, type ReactNode } from 'react'
import { DesktopSidebar } from '@/components/navigation/desktop-sidebar'
import { MobileBottomNav } from '@/components/navigation/mobile-bottom-nav'
import { departmentName } from '@/components/navigation/nav-config'
import type { PortalSessionUser, SessionUser } from '@/lib/auth/session-repository'

type AppShellProps = {
  user: PortalSessionUser
  department: SessionUser['department']
  children: ReactNode
  // The top bar's content (department, bell, account); without it the bar shows the department name.
  topBar?: ReactNode
  embedded?: boolean
}

export function AppShell({ user, department, children, topBar, embedded = false }: AppShellProps) {
  // Dialogs, menus and notices render under <body>, outside this tree: the root carries the department too.
  useEffect(() => {
    if (embedded) return
    document.documentElement.dataset.department = department
    return () => { delete document.documentElement.dataset.department }
  }, [department, embedded])

  if (embedded) return <>{children}</>

  return (
    <div data-department={department} className="min-h-dvh bg-background text-foreground">
      <a href="#main-content" className="sr-only z-50 rounded-md bg-surface px-4 py-2 text-sm font-semibold focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Ana içeriğe geç
      </a>
      <DesktopSidebar user={user} />
      <div className="min-h-dvh lg:pl-60">
        {/* Same bar on every screen: 56 px on a phone, 48 px beside the sidebar. */}
        <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b border-hairline bg-surface pl-5 pr-2 lg:h-12 lg:pl-8 lg:pr-4">
          {topBar ?? <span className="min-w-0 flex-1 truncate text-list-title font-semibold">{departmentName(department)}</span>}
        </header>
        <main id="main-content" tabIndex={-1} className="px-4 py-6 pb-24 sm:px-6 lg:px-8 lg:pb-8">
          {children}
        </main>
      </div>
      <MobileBottomNav user={user} />
    </div>
  )
}
