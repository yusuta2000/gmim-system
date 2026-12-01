'use client'

import { RouteError } from '@/components/app-shell/route-error'

// Pages outside the portal (login): no shell around them, so this one owns the <main>.
export default function RootError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="min-h-dvh bg-canvas px-5 py-12 text-ink lg:px-8">
      <RouteError reset={reset} />
    </main>
  )
}
