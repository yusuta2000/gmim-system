import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { Row } from '@/components/design-system/row'
import { click, render } from '@/test/render'

const longTitle = 'Erasmus+ değişim programı başvurularının ön değerlendirmesi ve bölüm koordinatörlüğüne raporlanması'

function draw(ui: React.ReactElement) {
  const host = document.createElement('ul')
  host.innerHTML = renderToStaticMarkup(ui)
  return host
}

describe('Row', () => {
  it('renders the title as a link with the full title available', () => {
    const host = draw(<Row title={longTitle} href="/tasks/t-1" meta="27 Kas" value="3 puan" />)
    const link = host.querySelector('a')!
    expect(link.getAttribute('href')).toBe('/tasks/t-1')
    expect(link.textContent).toContain(longTitle)
    // The title may be cut with an ellipsis; the whole title stays reachable on hover and for assistive technology.
    expect(host.querySelector(`[title="${longTitle}"]`)).not.toBeNull()
    expect(link.textContent).toContain('3 puan')
  })

  it('puts a waiting tag at the start of the meta line', () => {
    const host = draw(<Row title="Bölüm kurulu toplantı tutanağı" meta="Zeynep Arslan, 27 Kas" status="pending" perspective="manager" />)
    const meta = host.querySelector('[data-slot="meta"]')!
    const first = meta.firstElementChild as HTMLElement
    expect(first.hasAttribute('data-tag')).toBe(true)
    expect(first.textContent).toBe('Onay bekliyor')
    expect(meta.textContent).toBe('Onay bekliyorZeynep Arslan, 27 Kas')
  })

  it('writes a finished status as coloured text before the meta, joined by a comma', () => {
    // Brief §9.4: "Onaylandı, 27 Kas", no box.
    const host = draw(<Row title="Bölüm kurulu toplantı tutanağı" href="/tasks/t-2" meta="27 Kas" value="2 puan" status="approved" perspective="self" />)
    const meta = host.querySelector('[data-slot="meta"]')!
    expect(meta.textContent).toBe('Onaylandı, 27 Kas')
    expect(meta.querySelector('[data-tag]')).toBeNull()
    expect(meta.querySelector('[data-status="approved"]')?.textContent).toBe('Onaylandı')
  })

  it('in selection mode the whole row is the checkbox label', async () => {
    const onSelectedChange = vi.fn()
    const { container, unmount } = await render(
      <Row title="MÜDEK öz değerlendirme raporu tablo girişi" meta="Can Öztürk, 27 Kas" value="4 puan" selectable selected={false} onSelectedChange={onSelectedChange} />,
    )
    const checkbox = container.querySelector<HTMLInputElement>('input[type="checkbox"]')!
    const label = checkbox.closest('label')!
    expect(label.textContent).toContain('MÜDEK öz değerlendirme raporu tablo girişi')
    expect(label.textContent).toContain('4 puan')
    expect(container.querySelector('a')).toBeNull()

    // A tap on the title (not the box) still toggles the selection.
    await click(label.querySelector('[data-slot="title"]')!)
    expect(onSelectedChange).toHaveBeenCalledWith(true)
    await unmount()
  })
  it('sets the right-hand value in tabular figures unless told it is not a number', () => {
    // Brief §9.1: tabular figures only in a column of numbers compared top to bottom.
    const numeric = draw(<Row title="Bölüm kurulu toplantı tutanağı" meta="27 Kas" value="2 puan" />)
    expect(getValue(numeric).dataset.numeric).toBe('true')
    const text = draw(<Row title="GMI 105 Teknik Resim" meta="27 Kas" value="A-101" numericValue={false} />)
    expect(getValue(text).dataset.numeric).toBe('false')
  })
})

function getValue(host: HTMLElement) {
  return host.querySelector<HTMLElement>('[data-slot="value"]')!
}
