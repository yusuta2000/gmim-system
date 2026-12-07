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

  // Phone (ADR-0013 madde 4): the title sits in the top bar between the account and the bell, so the content does not
  // repeat a big title; a header with nothing else left takes no room.
  it('puts the title in the phone bar and leaves no empty gap behind', () => {
    const host = document.createElement('div')
    host.innerHTML = renderToStaticMarkup(<PageHeader title="Gelen kutusu" />)
    expect(host.querySelector('h1')?.className).toContain('max-lg:fixed')
    // Its own role (ADR-0031 madde 2), never the focus card's key-value.
    expect(host.querySelector('h1')?.className).toContain('max-lg:text-bar-title')
    expect(host.querySelector('h1')?.className).not.toContain('key-value')
    // A list page has no big title on any phone, a landscape one included: page-title is the record page's alone
    // (DESIGN.md "Sayfa başı", ADR-0031 madde 2; E3.6 review 16).
    expect(host.querySelector('h1')?.className).not.toContain('short:text-page-title')
    expect(host.querySelector('header')?.className).toContain('max-lg:mb-0')
    host.innerHTML = renderToStaticMarkup(<PageHeader title="Görevler" actions={<button type="button">Filtrele</button>} />)
    expect(host.querySelector('header')?.className).not.toContain('max-lg:mb-0')
  })

  // Desktop view row (ADR-0017 kart 2, Linear): a second 44 px line under the head, inside the same sticky header, so the
  // tabs and filters stay put while the list scrolls and the primary action keeps the top right.
  it('carries a view row as a second line under the head, inside the header', () => {
    const host = document.createElement('div')
    host.innerHTML = renderToStaticMarkup(
      <PageHeader title="Görevler" actions={<button type="button">Görev oluştur</button>} view={<div role="group" aria-label="Durum" />} />,
    )
    const header = host.querySelector('header')!
    const [head, view] = [...header.children]
    expect(head.querySelector('h1')?.textContent).toBe('Görevler')
    expect(head.querySelector('button')?.textContent).toBe('Görev oluştur')
    expect(view.getAttribute('data-part')).toBe('view-row')
    expect(view.querySelector('[role="group"]')?.getAttribute('aria-label')).toBe('Durum')
  })
})
