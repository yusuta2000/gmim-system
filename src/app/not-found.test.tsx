import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import NotFound from '@/app/not-found'

describe('not-found page', () => {
  it('not-found shows Turkish text and a link to /dashboard', () => {
    const doc = new DOMParser().parseFromString(renderToStaticMarkup(<NotFound />), 'text/html')
    expect(doc.querySelector('h1')?.textContent).toBe('Bu sayfa bulunamadı')
    const links = [...doc.querySelectorAll('a')]
    expect(links.map((a) => [a.textContent, a.getAttribute('href')])).toEqual([['Ana sayfaya dön', '/dashboard']])
  })
})
