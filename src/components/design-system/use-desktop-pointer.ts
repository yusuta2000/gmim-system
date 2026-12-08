'use client'

import { useSyncExternalStore } from 'react'
import { DESKTOP_POINTER, QUEUE_SPLIT, WIDE_LAYOUT } from './media'

// null while unknown (the server render and hydration): a screen that must not draw the wrong shape first (a desktop
// link to an open record) waits for the answer.
function useMediaMatch(query: string): boolean | null {
  return useSyncExternalStore<boolean | null>(
    (onChange) => {
      const list = window.matchMedia(query)
      list.addEventListener('change', onChange)
      return () => list.removeEventListener('change', onChange)
    },
    () => window.matchMedia(query).matches,
    () => null,
  )
}

// The one behaviour switch between phone and desktop (spec §4.0): a wide window driven by a mouse or trackpad. A tablet
// finger at 1024 px stays on phone behaviour.
export function useDesktopPointer(): boolean | null {
  return useMediaMatch(DESKTOP_POINTER)
}

// A queue's list and record side by side (ADR-0024).
export function useQueueSplit(): boolean | null {
  return useMediaMatch(QUEUE_SPLIT)
}

// The wide shell layout (>= 1024 px, same breakpoint as Tailwind's lg:).
export function useWideLayout(): boolean | null {
  return useMediaMatch(WIDE_LAYOUT)
}
