import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { ListSkeleton, RecordSkeleton } from '@/components/design-system/skeletons'

function draw(ui: React.ReactElement) {
  const host = document.createElement('div')
  host.innerHTML = renderToStaticMarkup(ui)
  return host
}

describe('skeletons', () => {
  it('exposes a status role while loading', () => {
    for (const host of [draw(<ListSkeleton />), draw(<RecordSkeleton />)]) {
      const status = host.querySelector('[role="status"]')!
      expect(status).not.toBeNull()
      expect(status.getAttribute('aria-label')).toBe('Yükleniyor')
      expect(status.getAttribute('aria-busy')).toBe('true')
    }
  })

  it('draws a list skeleton in the shape of rows', () => {
    expect(draw(<ListSkeleton rows={4} />).querySelectorAll('[data-part="row-skeleton"]')).toHaveLength(4)
  })
})
