'use client'

import type { ReactNode } from 'react'
import { AppShell } from '@/components/app-shell/app-shell'
import { PortalContextProvider, usePortalContext } from '@/components/app-shell/portal-context'
import { PortalQueryProvider } from '@/components/app-shell/query-provider'
import { PortalSessionProvider } from '@/components/app-shell/portal-session'
import { PortalToolbar } from '@/components/app-shell/portal-toolbar'
import { OpenRecordHost } from '@/components/entity/open-record-host'
import { RecordNavigationSession } from '@/components/entity/record-navigation-context'
import { FunModeLayer } from '@/features/fun-mode/fun-mode-layer'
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
  return (
    <AppShell user={user} department={department} topBar={<PortalToolbar />}>
      {/* `?acik=` opens a record on any page: beside it on desktop, as the page on a phone. */}
      <OpenRecordHost>{children}</OpenRecordHost>
      <FunModeLayer />
    </AppShell>
  )
}
