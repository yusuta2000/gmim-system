import { afterEach, vi } from 'vitest'
import { resetNavigation } from './nav-state'

// next/font/google needs the Next compiler; Vitest only needs the shape.
vi.mock('next/font/google', () => {
  const font = () => ({ variable: '--font-test', className: '' })
  return { Geist: font, Geist_Mono: font, Inter: font, IBM_Plex_Mono: font }
})

// Screens read the address and show notices through these; `src/test/screen.tsx` drives them.
vi.mock('next/navigation', async () => {
  const { nav, currentSearchParams } = await import('./nav-state')
  return {
    useRouter: () => ({ replace: nav.replace, push: nav.push, refresh: nav.refresh, back: nav.back, prefetch: vi.fn() }),
    usePathname: () => nav.pathname,
    useSearchParams: () => currentSearchParams(),
    redirect: (to: string) => { throw new Error(`NEXT_REDIRECT ${to}`) },
  }
})
vi.mock('sonner', async () => {
  const { toast } = await import('./nav-state')
  return { ...(await vi.importActual<Record<string, unknown>>('sonner')), toast }
})

// jsdom has no matchMedia. By default nothing matches (a phone, no reduced motion); a test that needs a desktop mouse
// stubs it with vi.stubGlobal, and unstubbing comes back to this.
if (typeof window !== 'undefined' && !window.matchMedia) {
  window.matchMedia = (query: string) => ({ matches: false, media: query, onchange: null, addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {}, dispatchEvent: () => false }) as MediaQueryList
}

// Every file starts with a clean address and no recorded notices.
afterEach(resetNavigation)

export {}
