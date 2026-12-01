'use client'

import { useEffect, type ReactNode } from 'react'
import { DesktopSidebar } from '@/components/navigation/desktop-sidebar'
import { MobileBottomNav } from '@/components/navigation/mobile-bottom-nav'
import { departmentName } from '@/components/navigation/nav-config'
import type { PortalSessionUser, SessionUser } from '@/lib/auth/session-repository'
import { useKeyboardInset } from '@/lib/keyboard-inset'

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
        {/* Same bar on every screen: 56 px (plus the notch) on a phone, 48 px beside the sidebar. A landscape phone
            (short: under 500 px tall) lets it scroll away with the page, so content keeps the little height there is. */}
        <header className="sticky top-0 z-20 flex h-[calc(3.5rem+env(safe-area-inset-top))] items-center gap-2 border-b border-hairline bg-surface pt-[env(safe-area-inset-top)] pr-[max(0.5rem,env(safe-area-inset-right))] pl-(--edge-left) short:static lg:h-12 lg:pt-0 lg:pl-8 lg:pr-4">
          {topBar ?? <span className="min-w-0 flex-1 truncate text-list-title font-semibold">{departmentName(department)}</span>}
        </header>
        <main id="main-content" tabIndex={-1} className="pt-6 pr-(--edge-right) pb-[calc(6rem+env(safe-area-inset-bottom))] pl-(--edge-left) lg:px-8 lg:pb-8">
          {children}
        </main>
      </div>
      <MobileBottomNav user={user} />
      <KeyboardWatch />
    </div>
  )
}

// One watcher per page: an embedded shell renders none, so an inner unmount never clears the outer one's state.
function KeyboardWatch() {
  useKeyboardInset()
  return null
}
