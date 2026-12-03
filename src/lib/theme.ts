'use client'

import { useSyncExternalStore } from 'react'

// One switch for the look: the `dark` class on <html>. The root layout's head script (theme-script.ts) sets it before
// first paint; setThemeChoice changes it. The user's choice is 'system' | 'light' | 'dark' in localStorage `gmim_theme`;
// nothing stored or an unknown value means 'system', which follows the OS setting live. Menus read the choice
// (useThemeChoice), anything that renders by theme (toasts) reads the effective theme (usePageTheme).
// Browser UI follows through CSS: `.dark { color-scheme: dark }` in globals.css.
export type ThemeChoice = 'system' | 'light' | 'dark'
export type PageTheme = 'light' | 'dark'

export const THEME_CHOICES: readonly { key: ThemeChoice; label: string }[] = [
  { key: 'system', label: 'Sistem' },
  { key: 'light', label: 'Açık' },
  { key: 'dark', label: 'Koyu' },
]

// Anything but 'light' or 'dark' is 'system' (theme-script.ts applies the same rule before first paint).
export const toThemeChoice = (value: string | null): ThemeChoice => (value === 'light' || value === 'dark' ? value : 'system')

const STORAGE_KEY = 'gmim_theme'
const DARK_QUERY = '(prefers-color-scheme: dark)'

const systemMedia = () => (typeof matchMedia === 'function' ? matchMedia(DARK_QUERY) : null)

export function resolveTheme(choice: ThemeChoice, systemDark: boolean): PageTheme {
  return choice === 'system' ? (systemDark ? 'dark' : 'light') : choice
}

// When storage is blocked the pick lives here for this page only.
let unsavedChoice: ThemeChoice = 'system'

function storedChoice(): ThemeChoice {
  try {
    return toThemeChoice(localStorage.getItem(STORAGE_KEY))
  } catch {
    return unsavedChoice
  }
}

function apply() {
  document.documentElement.classList.toggle('dark', resolveTheme(storedChoice(), systemMedia()?.matches ?? false) === 'dark')
}

const listeners = new Set<() => void>()
const notify = () => listeners.forEach((listener) => listener())

function subscribe(onChange: () => void) {
  listeners.add(onChange)
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
  // The OS setting changed: only 'system' follows it. Another tab changed the choice: follow that too.
  const media = systemMedia()
  const reapply = () => { apply(); notify() }
  const onStorage = (event: StorageEvent) => { if (event.key === STORAGE_KEY) reapply() }
  media?.addEventListener('change', reapply)
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(onChange)
    observer.disconnect()
    media?.removeEventListener('change', reapply)
    window.removeEventListener('storage', onStorage)
  }
}

// The server renders 'system' and light; the client catches up right after hydration, so markup matches.
export function useThemeChoice(): ThemeChoice {
  return useSyncExternalStore(subscribe, storedChoice, () => 'system')
}

export function usePageTheme(): PageTheme {
  return useSyncExternalStore(subscribe, () => (document.documentElement.classList.contains('dark') ? 'dark' : 'light'), () => 'light')
}

export function setThemeChoice(choice: ThemeChoice) {
  unsavedChoice = choice
  try {
    localStorage.setItem(STORAGE_KEY, choice)
  } catch {
    // Storage blocked: the theme still applies for this page.
  }
  apply()
  notify()
}
