import { redirect } from 'next/navigation'
import { MoreList } from '@/components/navigation/more-list'
import { getSessionUser } from '@/lib/auth/session'

// The manager's fifth tab. A user has five tabs and nothing left over, so the address leads home.
export default async function MorePage() {
  const user = await getSessionUser()
  if (!user || user.role === 'user') redirect('/dashboard')
  return <MoreList user={user} />
}
