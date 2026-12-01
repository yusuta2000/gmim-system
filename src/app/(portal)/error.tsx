'use client'

import { RouteError } from '@/components/app-shell/route-error'

// Renders inside the shell's <main>, so the sidebar, top bar and tabs stay usable.
export default function PortalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <RouteError reset={reset} />
}
