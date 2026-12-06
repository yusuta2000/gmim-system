'use client'

import { useEffect, type ReactNode } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import { AppShell } from '@/components/app-shell/app-shell'
import { PortalContextProvider, usePortalContext } from '@/components/app-shell/portal-context'
import { PortalQueryProvider } from '@/components/app-shell/query-provider'
import { PortalSessionProvider } from '@/components/app-shell/portal-session'
import { PortalToolbar } from '@/components/app-shell/portal-toolbar'
import { recordPath } from '@/components/app-shell/previous-path'
import { PeekHost } from '@/components/entity/peek-host'
import { RecordNavigationSession } from '@/components/entity/record-navigation-context'
import type { PortalSessionUser } from '@/lib/auth/session-repository'

export function PortalLayoutClient({ user, children }: { user: PortalSessionUser; children: ReactNode }) {
  return (
    <PortalQueryProvider>
      <PortalSessionProvider user={user}>
        <PortalContextProvider user={user}>
          <RecordNavigationSession><PortalChrome>{children}</PortalChrome></RecordNavigationSession>
        </PortalContextProvider>
      </PortalSessionProvider>
    </PortalQueryProvider>
  )
}

function PortalChrome({ children }: { children: ReactNode }) {
  const { user, department } = usePortalContext()
  const pathname = usePathname()
  const search = useSearchParams().toString()
  useEffect(() => { recordPath(search ? `${pathname}?${search}` : pathname) }, [pathname, search])
  return (
    <AppShell user={user} department={department} topBar={<PortalToolbar />}>
      {/* `?acik=` opens a record on any page: beside it on desktop, as the page on a phone. */}
      <PeekHost>{children}</PeekHost>
    </AppShell>
  )
}
