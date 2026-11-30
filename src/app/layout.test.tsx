import { describe, expect, it, vi } from 'vitest'

vi.mock('./globals.css', () => ({}))

import { renderToStaticMarkup } from 'react-dom/server'
import RootLayout from '@/app/layout'

// Layout renders <html>/<body>; inspect the content tree it builds for its children.
function bodyChildren() {
  const html = RootLayout({ children: <main>içerik</main> }) as React.ReactElement<{ children: React.ReactElement }>
  const body = html.props.children as React.ReactElement<{ children: React.ReactNode[] }>
  return body.props.children
}

describe('root layout', () => {
  it('mounts the Sonner toaster', () => {
    const markup = renderToStaticMarkup(<>{bodyChildren()}</>)
    // Sonner's live region; the Radix toaster renders a different region label.
    expect(markup).toContain('<section aria-label="Notifications alt+T"')
    expect(markup).not.toContain('Notifications (F8)')
  })
})
