'use client'

import { useSyncExternalStore } from 'react'
import { DESKTOP_POINTER as QUERY } from './media'

// The one behaviour switch between phone and desktop (spec §4.0): a wide window driven by a mouse or trackpad. A tablet
// finger at 1024 px stays on phone behaviour. null while unknown (the server render and hydration): a screen that must
// not draw the wrong shape first (a desktop link to an open record) waits for the answer.
function subscribe(onChange: () => void) {
  const list = window.matchMedia(QUERY)
  list.addEventListener('change', onChange)
  return () => list.removeEventListener('change', onChange)
}

export function useDesktopPointer(): boolean | null {
  return useSyncExternalStore<boolean | null>(subscribe, () => window.matchMedia(QUERY).matches, () => null)
}
