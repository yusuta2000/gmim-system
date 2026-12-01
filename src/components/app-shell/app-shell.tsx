'use client'

import { useEffect, type ReactNode } from 'react'
import { Ship } from 'lucide-react'
import { DesktopSidebar } from '@/components/navigation/desktop-sidebar'
import { MobileBottomNav } from '@/components/navigation/mobile-bottom-nav'
import type { PortalSessionUser, SessionUser } from '@/lib/auth/session-repository'

type AppShellProps = {
  user: PortalSessionUser
  department: SessionUser['department']
  children: ReactNode
  utilityActions?: ReactNode
  embedded?: boolean
}

const departmentLabels: Record<SessionUser['department'], string> = {
  GMIM: 'Gemi Makineleri İşletme Mühendisliği',
  DUIM: 'Deniz Ulaştırma İşletme Mühendisliği',
}

export function AppShell({ user, department, children, utilityActions, embedded = false }: AppShellProps) {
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
        <header className="sticky top-0 z-20 border-b border-border bg-surface/95">
          <div className="flex min-h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3 lg:hidden">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-navy text-white">
                <Ship aria-hidden="true" className="size-5" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{department}</p>
                <p className="truncate text-xs text-text-secondary">{departmentLabels[department]}</p>
              </div>
            </div>
            <div className="hidden min-w-0 lg:block">
              <p className="text-sm font-semibold">{department}</p>
              <p className="truncate text-xs text-text-secondary">{departmentLabels[department]}</p>
            </div>
            {utilityActions && <div className="flex shrink-0 items-center gap-1.5">{utilityActions}</div>}
          </div>
        </header>
        <main id="main-content" tabIndex={-1} className="px-4 py-6 pb-24 sm:px-6 lg:px-8 lg:pb-8">
          {children}
        </main>
      </div>
      <MobileBottomNav user={user} />
    </div>
  )
}
