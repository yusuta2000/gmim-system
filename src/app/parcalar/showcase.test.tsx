import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { PartsShowcase } from '@/app/parcalar/showcase'
import { nav } from '@/test/screen'

// The server cannot know whether a desktop mouse or a phone opens `?peek=`: it draws neither record shape, so a desktop
// link never flashes the phone page first.
describe('PartsShowcase with ?peek=', () => {
  it('renders no record shape while the pointer is unknown', () => {
    nav.pathname = '/parcalar'
    nav.search = 'peek=t1'
    const html = renderToStaticMarkup(<PartsShowcase />)
    expect(html).not.toContain('data-part="record-page"')
    expect(html).not.toContain('data-part="record-panel"')
    expect(html).toContain('data-part="record-placeholder"')
  })

  it('renders the list when no record is open', () => {
    nav.pathname = '/parcalar'
    const html = renderToStaticMarkup(<PartsShowcase />)
    expect(html).toContain('id="main-content"')
    expect(html).not.toContain('data-part="record-placeholder"')
  })
})
