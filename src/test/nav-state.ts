import { vi } from 'vitest'

// Shared by the global next/navigation and sonner mocks in setup.ts, so a screen test can set the address and read what the screen did.
export const nav = { pathname: '/', search: '', replace: vi.fn(), push: vi.fn(), refresh: vi.fn(), back: vi.fn() }
export const toast = { success: vi.fn(), error: vi.fn(), warning: vi.fn(), info: vi.fn(), custom: vi.fn(), dismiss: vi.fn() }

export const currentSearchParams = () => new URLSearchParams(nav.search)

export function resetNavigation() {
  for (const fn of [nav.replace, nav.push, nav.refresh, nav.back, ...Object.values(toast)]) fn.mockReset()
  nav.pathname = '/'
  nav.search = ''
}
