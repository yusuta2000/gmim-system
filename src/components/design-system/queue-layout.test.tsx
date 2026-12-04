import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { QueueLayout } from '@/components/design-system/queue-layout'

const draw = (footer?: React.ReactNode) => {
  const host = document.createElement('div')
  host.innerHTML = renderToStaticMarkup(<QueueLayout list={<ul><li>Bildirim</li></ul>} record={<h2>Kayıt</h2>} recordLabel="Seçili bildirim" footer={footer} />)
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
})
