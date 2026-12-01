'use client'

import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { prefetchRoute } from '@/lib/route-prefetch'
import type { SessionUser } from '@/lib/auth/session-repository'

// Props for a navigation link: on hover, keyboard focus or first touch, load the page's data (React Query) and mark the link
// `prefetch` so Next loads the whole page, not just its loading shell, before the click. Only links the person reaches are warmed.
// Without a signed-in user (a link drawn outside the portal) there is nothing to warm.
export function useRoutePrefetch(user: SessionUser | undefined, department: SessionUser['department'] | undefined) {
  const queryClient = useQueryClient()
  const [warmed, setWarmed] = useState<ReadonlySet<string>>(new Set())
  const warm = (href: string) => {
    if (!user || !department) return
    void prefetchRoute(queryClient, href, user, department)
    setWarmed((current) => (current.has(href) ? current : new Set(current).add(href)))
  }
  return (href: string) => ({
    prefetch: warmed.has(href) ? true : undefined,
    onPointerEnter: (event: React.PointerEvent) => { if (event.pointerType === 'mouse') warm(href) },
    onFocus: () => warm(href),
    onTouchStart: () => warm(href),
  })
}
