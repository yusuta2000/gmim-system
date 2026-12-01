import { redirect } from 'next/navigation'
import PortalClient from '@/app/portal-client'
import { getSessionUser } from '@/lib/auth/session'
import { safeNextPath } from '@/lib/next-path'

export default async function HomePage({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const raw = (await searchParams).next
  const next = safeNextPath(typeof raw === 'string' ? raw : null)
  const user = await getSessionUser()
  if (user) redirect(next ?? '/dashboard')

  return next ? <PortalClient next={next} /> : <PortalClient />
}
