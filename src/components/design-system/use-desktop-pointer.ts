'use client'

import { useSyncExternalStore } from 'react'

// The one behaviour switch between phone and desktop (spec §4.0): a wide window driven by a mouse or trackpad. A tablet
// finger at 1024 px stays on phone behaviour. The server and the first paint assume the phone.
const QUERY = '(min-width: 1024px) and (pointer: fine)'

function subscribe(onChange: () => void) {
  const list = window.matchMedia(QUERY)
  list.addEventListener('change', onChange)
  return () => list.removeEventListener('change', onChange)
}

export function useDesktopPointer() {
  return useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false)
}
