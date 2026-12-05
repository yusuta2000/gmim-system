import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { PointRow } from '@/components/design-system/point-row'

function draw(ui: React.ReactElement) {
  const host = document.createElement('ul')
  host.innerHTML = renderToStaticMarkup(ui)
  return host
}

describe('PointRow', () => {
  it('keeps linked point rows at touch height', () => {
    const host = draw(<PointRow rank={1} name="Can Öztürk" points={7} href="/people/p-4" />)
    expect([...host.querySelector('a > span')!.classList]).toContain('lg:not-any-pointer-coarse:py-2.5')
  })

  it('marks the current user with (siz) meta', () => {
    // Brief §9.9 K7: the own row is marked beside the name, not with a box.
    const own = draw(<PointRow rank={3} name="Emre Aydın" points={8} self href="/people/p-3" />)
    const name = own.querySelector('[data-slot="name"]')!
    expect(name.textContent).toBe('Emre Aydın (siz)')
    expect(name.querySelector('[data-slot="self"]')?.textContent).toBe(' (siz)')
    expect(draw(<PointRow rank={4} name="Selin Korkmaz" points={9} />).textContent).not.toContain('(siz)')
  })

  it('keeps "(siz)" outside the part of the name that is cut short (critique P1, 320px)', () => {
    const own = draw(<PointRow rank={6} name="E2E GMİM Kullanıcı Uzun Soyadlı" points={400} self deviation={25} deviationScale={175} href="/points/me" />)
    expect(own.querySelector('[data-slot="self"]')).not.toBeNull()
    expect(own.querySelector('.truncate [data-slot="self"]')).toBeNull()
  })

  it('says what the deviation number is on a phone, where there is no column header', () => {
    const row = draw(<PointRow rank={1} name="Ayşe" points={200} deviation={-175} deviationScale={175} taskCount={55} lastTask="2026-12-16T00:00:00.000Z" />)
    expect(row.querySelector('[data-slot="deviation"] [aria-hidden="true"]:not([data-slot="deviation-bar"])')?.textContent).toMatch(/^−175( sapma)$/)
  })

  it('right-aligns rank and points as tabular numbers', () => {
    const host = draw(<PointRow rank={12} name="Ayşe Yıldırım" points={14} href="/people/p-1" />)
    const rank = host.querySelector('[data-slot="rank"]')!
    const points = host.querySelector('[data-slot="points"]')!
    expect(rank.textContent).toBe('12')
    // Only the number; the column header says "Puan" (brief §9.7).
    expect(points.textContent).toBe('14')
    for (const cell of [rank, points]) {
      expect(cell.getAttribute('data-numeric')).toBe('true')
      expect(cell.getAttribute('data-align')).toBe('end')
    }
    // The name is text, never tabular.
    expect(host.querySelector('[data-slot="name"]')?.hasAttribute('data-numeric')).toBe(false)
  })

  it('shows the role under the name only when it is not Ar.Gör.', () => {
    expect(draw(<PointRow rank={1} name="Begüm Kaya" role="Temsilci" points={6} />).querySelector('[data-slot="role"]')?.textContent).toBe('Temsilci')
    expect(draw(<PointRow rank={2} name="Can Öztürk" role="Ar.Gör." points={7} />).querySelector('[data-slot="role"]')).toBeNull()
  })

  it('draws the column header row in header mode', () => {
    const host = draw(<PointRow header />)
    expect(host.textContent).toBe('AdPuan')
    expect(host.querySelector('a')).toBeNull()
  })

  it('opens the person from a link when there is one, and stays plain text otherwise', () => {
    expect(draw(<PointRow rank={1} name="Can Öztürk" points={7} href="/people/p-4" />).querySelector('a')?.getAttribute('href')).toBe('/people/p-4')
    expect(draw(<PointRow rank={1} name="Can Öztürk" points={7} />).querySelector('a')).toBeNull()
  })

  it('fills the panel in the Puan Tablosu and in a strip embedded in another list', () => {
    // ADR-0017 1-A: lists use the whole panel, so the table has no cap of its own. Inside the inbox the strip's points
    // read like a Row value ("8 puan").
    const table = draw(<PointRow rank={1} name="Emre Aydın" points={8} />).querySelector('li')!
    expect(table.getAttribute('data-width')).toBe('fill')
    expect(draw(<PointRow header />).querySelector('li')!.getAttribute('data-width')).toBe('fill')
    expect(table.querySelector('[data-slot="points"]')?.textContent).toBe('8')

    const strip = draw(<PointRow rank={1} name="Emre Aydın" points={8} embedded />).querySelector('li')!
    expect(strip.getAttribute('data-width')).toBe('fill')
    const points = strip.querySelector('[data-slot="points"]')!
    expect(points.textContent).toBe('8 puan')
    expect(points.getAttribute('data-numeric')).toBe('true')
    expect(points.getAttribute('data-emphasis')).toBe('value')
  })
})
