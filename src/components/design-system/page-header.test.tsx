import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { PageHeader } from '@/components/design-system/page-header'

describe('PageHeader', () => {
  it('is the page heading and carries its actions beside it', () => {
    const host = document.createElement('div')
    host.innerHTML = renderToStaticMarkup(<PageHeader title="Görevler" actions={<button type="button">Görev ekle</button>} />)
    const heading = host.querySelector('h1')!
    expect(heading.textContent).toBe('Görevler')
    expect(host.querySelector('header button')?.textContent).toBe('Görev ekle')
  })

  it('may carry one meta line under the title, inside the header', () => {
    const host = document.createElement('div')
    host.innerHTML = renderToStaticMarkup(<PageHeader title="Puan baremleri" meta="Baremler iki bölümde ortaktır." />)
    expect(host.querySelector('header p')?.textContent).toBe('Baremler iki bölümde ortaktır.')
    expect(host.querySelector('h1')?.textContent).toBe('Puan baremleri')
  })
})
