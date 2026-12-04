import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { QueueLayout } from '@/components/design-system/queue-layout'

const draw = (footer?: React.ReactNode, listFooter?: React.ReactNode) => {
  const host = document.createElement('div')
  host.innerHTML = renderToStaticMarkup(<QueueLayout list={<ul><li>Bildirim</li></ul>} listFooter={listFooter} record={<h2>Kayıt</h2>} recordLabel="Seçili bildirim" footer={footer} />)
  return host
}

describe('QueueLayout', () => {
  it('puts the list first and the record beside it in a named region', () => {
    const host = draw()
    const [list, record] = host.querySelector('[data-part="queue-layout"]')!.children
    expect(list.textContent).toBe('Bildirim')
    expect(record.getAttribute('aria-label')).toBe('Seçili bildirim')
    expect(record.querySelector('h2')?.textContent).toBe('Kayıt')
  })

  it('pins the decision bar under the record, outside its scrolling body', () => {
    const host = draw(<button type="button">Onayla</button>)
    const footer = host.querySelector('[data-part="record-footer"]')!
    expect(footer.textContent).toBe('Onayla')
    expect(footer.parentElement?.getAttribute('aria-label')).toBe('Seçili bildirim')
    expect(draw().querySelector('[data-part="record-footer"]')).toBeNull()
  })

  it('pins the bulk bar under the list, not under the record', () => {
    const host = draw(undefined, <button type="button">2 kaydı onayla</button>)
    const footer = host.querySelector('[data-part="list-footer"]')!
    expect(footer.textContent).toBe('2 kaydı onayla')
    expect(footer.closest('[aria-label="Seçili bildirim"]')).toBeNull()
    expect(footer.parentElement?.textContent).toContain('Bildirim')
  })
})
