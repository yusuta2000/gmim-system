import { vi } from 'vitest'

// Shared by the global next/navigation and sonner mocks in setup.ts, so a screen test can set the address and read what the screen did.
export const nav = { pathname: '/', search: '', replace: vi.fn(), push: vi.fn(), refresh: vi.fn() }
export const toast = { success: vi.fn(), error: vi.fn(), warning: vi.fn(), info: vi.fn() }

const cache = new Map<string, URLSearchParams>()
export function currentSearchParams() {
  let params = cache.get(nav.search)
  if (!params) { params = new URLSearchParams(nav.search); cache.set(nav.search, params) }
  return params
}
