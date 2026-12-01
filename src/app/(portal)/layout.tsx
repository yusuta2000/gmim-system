import type { ReactNode } from 'react'
import { Suspense } from 'react'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { PortalLayoutClient } from '@/components/app-shell/portal-layout-client'
import { SessionLoading } from '@/components/app-shell/portal-loading'
import { getSessionUser } from '@/lib/auth/session'
import { loginHref } from '@/lib/next-path'

export default async function PortalLayout({ children }: { children: ReactNode }) {
  const user = await getSessionUser()
  // An expired session keeps the requested path (set by src/proxy.ts) so login can return to it.
  if (!user) redirect(loginHref((await headers()).get('x-portal-path')))

  return (
    <Suspense fallback={<SessionLoading />}>
      <PortalLayoutClient user={user}>{children}</PortalLayoutClient>
    </Suspense>
  )
}
