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

// ui-sdk popups (top layer, animations, measuring) need these in jsdom. Assigned, not `??=`: jsdom has partial
// versions of some of them (ui-sdk skill, references/testing.md). Strict mode turns ui-sdk dev warnings into failures.
declare global {
  var __UI_SDK_STRICT__: boolean | undefined
}
if (typeof window !== 'undefined') {
  globalThis.__UI_SDK_STRICT__ = true
  HTMLElement.prototype.showPopover = function () {}
  HTMLElement.prototype.hidePopover = function () {}
  Element.prototype.getAnimations = () => []
  Element.prototype.scrollIntoView = function () {}
  Element.prototype.checkVisibility = () => true
  Element.prototype.getClientRects = () => [] as unknown as DOMRectList
  document.elementFromPoint = () => null
  document.elementsFromPoint = () => []
  globalThis.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} }
  globalThis.IntersectionObserver = class { root = null; rootMargin = ''; thresholds = []; observe() {} unobserve() {} disconnect() {} takeRecords() { return [] } } as unknown as typeof IntersectionObserver
  const style = document.createElement('style')
  style.textContent = '[popover] { display: block !important }'
  document.head.append(style)
}

// Every file starts with a clean address and no recorded notices.
afterEach(resetNavigation)

export {}
