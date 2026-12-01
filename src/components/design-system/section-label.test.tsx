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
})
