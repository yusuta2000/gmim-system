'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import { useQueueSplit } from '@/components/design-system/use-desktop-pointer'
import { DesktopSidebar } from '@/components/navigation/desktop-sidebar'
import { MobileBottomNav } from '@/components/navigation/mobile-bottom-nav'
import { departmentName } from '@/components/navigation/nav-config'
import type { PortalSessionUser, SessionUser } from '@/lib/auth/session-repository'
import { useKeyboardInset } from '@/lib/keyboard-inset'
import { pointsRecordId, POINTS_PATH } from '@/lib/record-links'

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

  // The desktop panel scrolls itself, so a new page starts at its top (the browser only resets the window).
  const main = useRef<HTMLElement>(null)
  const pathname = usePathname()
  const split = useQueueSplit()
  // A person selection on wide Sıra keeps the same list and panel (ADR-0036).
  const scrollPage = split && pointsRecordId(pathname) ? POINTS_PATH : pathname
  useEffect(() => { main.current?.scrollTo?.({ top: 0 }) }, [scrollPage])

  if (embedded) return <>{children}</>

  return (
    <div data-department={department} className="min-h-dvh bg-background text-foreground lg:bg-surface-sunken">
      <a href="#main-content" className="sr-only z-50 rounded-control bg-surface px-4 py-2 text-list-title focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Ana içeriğe geç
      </a>
      <DesktopSidebar user={user} />
      {/* flow-root keeps the panel's top margin inside this box; without it the margin escapes and the page grows by
          --shell-gap, which shows a second scrollbar (improve-ui tur 2, kart 8). */}
      <div className="min-h-dvh lg:flow-root lg:pl-(--sidebar-w)">
        {/* Phone: one bar on every screen, 56 px plus the notch; a landscape phone (short) lets it scroll away. Desktop
            (ADR-0013): no top bar; the same element sits at the head of the sidebar, level with the panel's head row. */}
        <header className="sticky top-0 z-20 flex h-[calc(3.5rem+env(safe-area-inset-top))] items-center gap-2 border-b border-hairline bg-surface pt-[env(safe-area-inset-top)] pr-[max(0.5rem,env(safe-area-inset-right))] pl-(--edge-left) short:static lg:fixed lg:top-(--shell-gap) lg:left-0 lg:z-40 lg:h-(--panel-head) lg:w-(--sidebar-w) lg:gap-1 lg:border-0 lg:bg-transparent lg:pt-0 lg:pr-2 lg:pl-3">
          {topBar ?? <span className="min-w-0 flex-1 truncate text-list-title">{departmentName(department)}</span>}
        </header>
        {/* Desktop: the content is an inset panel on the darker page (--shell-gap around it, 12 px corner) that scrolls on its own. */}
        <main ref={main} id="main-content" tabIndex={-1} className="pt-6 pr-(--edge-right) pb-[calc(6rem+env(safe-area-inset-bottom))] pl-(--edge-left) lg:sticky lg:top-(--shell-gap) lg:my-(--shell-gap) lg:mr-(--shell-gap) lg:h-[calc(100dvh-2*var(--shell-gap))] lg:overflow-y-auto lg:overscroll-contain lg:rounded-panel lg:border lg:border-hairline lg:bg-canvas lg:px-8 lg:pb-8 lg:shadow-panel">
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
