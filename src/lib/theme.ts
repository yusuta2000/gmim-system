'use client'

import { useSyncExternalStore } from 'react'

// One source for the theme: the `dark` class on <html>. The root layout's head script sets it
// from localStorage `gmim_theme` before first paint; setPageTheme changes it. Everything that
// shows the theme (toolbar button, toasts) reads it here, never from the system setting.
// Browser UI follows through CSS: `.dark { color-scheme: dark }` in globals.css.
export type PageTheme = 'light' | 'dark'

const STORAGE_KEY = 'gmim_theme'

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
  return () => observer.disconnect()
}

const current = (): PageTheme => (document.documentElement.classList.contains('dark') ? 'dark' : 'light')

// The server renders light; the client catches up right after hydration, so markup matches.
export function usePageTheme(): PageTheme {
  return useSyncExternalStore(subscribe, current, () => 'light')
}

export function setPageTheme(theme: PageTheme) {
  document.documentElement.classList.toggle('dark', theme === 'dark')
  try {
    localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    // Storage blocked: the theme still applies for this page.
  }
}
