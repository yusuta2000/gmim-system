'use client'

import { useSyncExternalStore } from 'react'

// Eğlence modu (asked by Yusuf 2026-12-09): a sea scene over the portal, a sailor's tune and waves, a ship's horn on
// Onayla. The choice lives in this browser's localStorage `gmim_fun`; anything unknown is 'off'. The scene and the
// sounds live in src/lib/fun-engine.ts (a canvas drawing, not a screen: its cartoon colours are no design tokens), which is loaded only once someone turns the mode on.
export type FunChoice = 'off' | 'on' | 'quiet'

export const FUN_CHOICES: readonly { key: FunChoice; label: string }[] = [
  { key: 'off', label: 'Kapalı' },
  { key: 'on', label: 'Açık' },
  { key: 'quiet', label: 'Açık, sessiz' },
]

const STORAGE_KEY = 'gmim_fun'

export const toFunChoice = (value: string | null): FunChoice => (value === 'on' || value === 'quiet' ? value : 'off')

// When storage is blocked the pick lives here for this page only.
let unsavedChoice: FunChoice = 'off'

function storedChoice(): FunChoice {
  try {
    return toFunChoice(localStorage.getItem(STORAGE_KEY))
  } catch {
    return unsavedChoice
  }
}

const listeners = new Set<() => void>()

function subscribe(onChange: () => void) {
  listeners.add(onChange)
  const onStorage = (event: StorageEvent) => { if (event.key === STORAGE_KEY) onChange() }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(onChange)
    window.removeEventListener('storage', onStorage)
  }
}

export function useFunChoice(): FunChoice {
  return useSyncExternalStore(subscribe, storedChoice, () => 'off')
}

export function setFunChoice(choice: FunChoice) {
  unsavedChoice = choice
  try {
    localStorage.setItem(STORAGE_KEY, choice)
  } catch {
    // Storage blocked: the choice still applies for this page.
  }
  listeners.forEach((listener) => listener())
}

// The ship's horn after an approval, only while the mode is on with sound.
export function playApproveHorn() {
  if (storedChoice() !== 'on') return
  void import('@/lib/fun-engine').then((engine) => engine.horn())
}
