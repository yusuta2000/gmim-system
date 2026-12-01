'use client'

import { ErrorBlock, ListSkeleton, PageHeader } from '@/components/design-system'
import { usePortalContext } from '@/components/app-shell/portal-context'
import { InboxManager } from '@/features/dashboard/components/inbox-manager'
import { InboxUser } from '@/features/dashboard/components/inbox-user'
import { useDashboard } from '@/features/dashboard/queries/use-dashboard'

// Gelen kutusu (spec D1, brief §9.4): one focus card with what waits for the reader, a link to the rest, then the latest
// finished updates. The address stays /dashboard (spec invariant 7); the title is drawn before the data arrives.
export function DashboardScreen() {
  const { department } = usePortalContext()
  const inbox = useDashboard(department)

  return (
    // The list column is at most 720 px on desktop, beside a 420 px Peek (brief §9.8).
    <div className="min-w-0 max-w-180">
      <PageHeader title="Gelen kutusu" />
      {inbox.isPending ? (
        <ListSkeleton rows={4} />
      ) : inbox.isError ? (
        <ErrorBlock message="Gelen kutusu yüklenemedi. Bağlantınızı kontrol edip yeniden deneyin." onRetry={() => inbox.refetch()} />
      ) : inbox.data.kind === 'manager' ? (
        <InboxManager data={inbox.data} />
      ) : (
        <InboxUser data={inbox.data} />
      )}
    </div>
  )
}
