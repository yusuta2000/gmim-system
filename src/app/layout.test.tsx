import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('./globals.css', () => ({}))
vi.mock('next/font/google', () => ({
  Inter: vi.fn(() => ({ variable: 'inter-variable-class', className: 'inter-class' })),
}))

import { Children, isValidElement, type ReactElement, type ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { Inter } from 'next/font/google'
import RootLayout, { viewport } from '@/app/layout'

type Props = { children?: ReactNode; className?: string; name?: string; content?: string; dangerouslySetInnerHTML?: { __html: string } }

// Layout renders <html>/<body>; inspect the element tree it builds instead of mounting a document.
function htmlChildren() {
  const html = RootLayout({ children: <main>içerik</main> }) as ReactElement<Props>
  return Children.toArray(html.props.children).filter(isValidElement) as ReactElement<Props>[]
}

function part(type: string) {
  return htmlChildren().find((child) => child.type === type)
}

function bodyChildren() {
  return part('body')!.props.children
}

function headParts() {
  return Children.toArray(part('head')?.props.children).filter(isValidElement) as ReactElement<Props>[]
}

function runThemeScript() {
  const script = headParts().find((child) => child.type === 'script')
  document.head.innerHTML = '<meta name="color-scheme" content="light dark">'
  new Function(script!.props.dangerouslySetInnerHTML!.__html)()
}

// jsdom here has no storage; same in-memory stand-in as portal-client.test.tsx.
function memoryStorage() {
  const data = new Map<string, string>()
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), removeItem: (k: string) => void data.delete(k), clear: () => data.clear() }
}

beforeEach(() => vi.stubGlobal('localStorage', memoryStorage()))

afterEach(() => {
  vi.unstubAllGlobals()
  document.documentElement.className = ''
  document.head.innerHTML = ''
})

describe('root layout', () => {
  it('lets the on-screen keyboard resize the layout, so a bottom sheet stays above it', () => {
    expect(viewport).toMatchObject({ width: 'device-width', initialScale: 1, interactiveWidget: 'resizes-content' })
  })

  it('draws edge to edge so the safe-area insets are real numbers the bars pad by (ADR-0009, T14)', () => {
    expect(viewport).toMatchObject({ viewportFit: 'cover' })
  })

  it('mounts the notice host (Sonner) with a Turkish region name', () => {
    const markup = renderToStaticMarkup(<>{bodyChildren()}</>)
    // Sonner's live region; the Radix toaster renders a different region label.
    expect(markup).toContain('<section aria-label="Bildirimler alt+T"')
    expect(markup).not.toContain('Notifications (F8)')
  })

  it('has a color-scheme meta and a theme script before the body content', () => {
    const order = htmlChildren().map((child) => child.type)
    expect(order.indexOf('head')).toBeGreaterThan(-1)
    expect(order.indexOf('head')).toBeLessThan(order.indexOf('body'))

    const head = headParts()
    const meta = head.findIndex((child) => child.type === 'meta' && child.props.name === 'color-scheme')
    const script = head.findIndex((child) => child.type === 'script')
    expect(head[meta]?.props.content).toBe('light dark')
    expect(script).toBeGreaterThan(meta)

    // The saved choice is applied before anything paints (the class carries palette and color-scheme).
    // The meta stays as rendered: React hydrates <head> and would duplicate a changed meta.
    localStorage.setItem('gmim_theme', 'dark')
    runThemeScript()
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    expect(document.querySelector('meta[name="color-scheme"]')?.getAttribute('content')).toBe('light dark')

    localStorage.clear()
    document.documentElement.className = ''
    runThemeScript()
    expect(document.documentElement.classList.contains('dark')).toBe(false)
  })

  it('uses the Inter variable on body', () => {
    expect(part('body')!.props.className?.split(/\s+/)).toContain('inter-variable-class')
    // Turkish letters (ğ, ş, ı, İ) are in latin-ext. No weight list: the variable face carries the 450 text weight
    // (ADR-0012 madde 3); a fixed list would make the browser synthesize it.
    expect(vi.mocked(Inter)).toHaveBeenCalledWith(expect.objectContaining({
      subsets: expect.arrayContaining(['latin', 'latin-ext']),
      variable: '--font-inter',
    }))
    expect(vi.mocked(Inter).mock.calls[0][0]).not.toHaveProperty('weight')
  })
})
