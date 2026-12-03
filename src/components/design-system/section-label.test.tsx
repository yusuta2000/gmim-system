import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { SectionLabel } from '@/components/design-system/section-label'

describe('SectionLabel', () => {
  it('names a section as a level-two heading in sentence case', () => {
    const host = document.createElement('div')
    host.innerHTML = renderToStaticMarkup(<SectionLabel>Son güncellemeler</SectionLabel>)
    expect(host.querySelector('h2')?.textContent).toBe('Son güncellemeler')
  })

  it('steps down to a level-three heading inside a record that has its own heading', () => {
    const host = document.createElement('div')
    host.innerHTML = renderToStaticMarkup(<SectionLabel level={3}>Son görevler</SectionLabel>)
    expect(host.querySelector('h2')).toBeNull()
    expect(host.querySelector('h3')?.textContent).toBe('Son görevler')
  })

  it('keeps the 8px gap by default, takes the screen\'s own spacing, and carries an id for aria-labelledby', () => {
    const host = document.createElement('div')
    host.innerHTML = renderToStaticMarkup(<><SectionLabel>A</SectionLabel><SectionLabel id="b" className="mb-1">B</SectionLabel></>)
    const [first, second] = host.querySelectorAll('h2')
    expect(first.className).toContain('mb-2')
    expect(second.id).toBe('b')
    expect(second.className).toContain('mb-1')
    expect(second.className).not.toContain('mb-2')
    expect(first.className).not.toContain('text-ink-muted')
  })
})
