import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { PointRow } from '@/components/design-system/point-row'
import { Row } from '@/components/design-system/row'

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
    const own = draw(<PointRow rank={6} name="E2E GMİM Kullanıcı Uzun Soyadlı" points={400} self deviation={25} href="/points/me" />)
    expect(own.querySelector('[data-slot="self"]')).not.toBeNull()
    expect(own.querySelector('.truncate [data-slot="self"]')).toBeNull()
  })

  it('says what the deviation number is on a phone, where there is no column header', () => {
    const row = draw(<PointRow rank={1} name="Ayşe" points={200} deviation={-175} taskCount={55} lastTask="2026-12-16T00:00:00.000Z" />)
    expect(row.querySelector('[data-slot="deviation-bar"]')).toBeNull()
    expect(row.querySelector('[data-slot="deviation"] [aria-hidden="true"]')?.textContent).toMatch(/^−175( sapma)$/)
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

  // E3.6 görsel inceleme 2 (DESIGN.md "Satır yüksekliği"): from a 768 px list the row is one 44 px line, so the role
  // sits beside the name and "(siz)" there too; under 768 px it goes under the name.
  it('keeps name, (siz) and role on one line in a wide list', () => {
    const host = draw(<PointRow rank={7} name="E2E GMİM Temsilci" role="Temsilci" self points={13} deviation={0.2} taskCount={4} lastTask="2026-12-12" href="/points/me" />)
    const role = host.querySelector('[data-slot="role"]')!
    const cell = role.parentElement!
    expect(cell.querySelector('[data-slot="name"]')).not.toBeNull()
    expect(cell.className.split(' ')).toEqual(expect.arrayContaining(['flex-col', '@min-list-wide/point:flex-row', '@min-list-wide/point:items-baseline']))
    expect(role.className.split(' ')).toContain('truncate')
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

  // Bilet 07 artığı (E3.6 bilet 15): hover and the open row's tint live on one line-box, as on Row, so every list has one
  // tint carrier; the link itself paints nothing.
  it('takes its hover tint on the line-box, and the open row its selected tint there too', () => {
    const plain = draw(<PointRow rank={1} name="Can Öztürk" points={7} href="/people/p-4" />)
    const box = plain.querySelector('[data-slot="line-box"]')!.className.split(' ')
    expect(box).toEqual(expect.arrayContaining(['rounded-control', 'hover:bg-surface-hover', 'has-[[data-slot=target]:active]:bg-surface-hover']))
    expect(plain.querySelector('a')!.className).not.toMatch(/bg-surface/)
    const open = draw(<PointRow rank={1} name="Can Öztürk" points={7} href="/people/p-4" current />)
    const openBox = open.querySelector('[data-slot="line-box"]')!.className.split(' ')
    expect(openBox).toContain('bg-surface-selected')
    expect(openBox).not.toContain('hover:bg-surface-hover')
    expect(open.querySelector('a')!.className).not.toMatch(/bg-surface/)
    expect(draw(<PointRow rank={1} name="Can Öztürk" points={7} />).innerHTML).not.toMatch(/bg-surface-(hover|selected)/)
  })

  // E3.6 review 13: one tint box for every list. The Sıra's row and Row draw it from one source, so they cannot drift.
  it.each([false, true])('paints the same tint box as Row (open: %s)', (current) => {
    const tint = (host: HTMLElement) => host.querySelector('[data-slot="line-box"]')!.className.split(' ').filter((name) => /bg-|rounded|-mx-|px-|hover/.test(name)).sort()
    const point = draw(<PointRow rank={1} name="Can Öztürk" points={7} href="/people/p-4" current={current} />)
    const row = draw(<Row title="Can Öztürk" href="/people/p-4" current={current} />)
    expect(tint(point)).toEqual(tint(row))
  })

  // ADR-0031 madde 3: a wide list's one-line row is 44 px, like Row's; the height is the row's, not its padding. "Wide" is
  // 768 px (DESIGN.md "Satır yüksekliği"), read from the one container token, never a number in the part (E3.6 review 14).
  it('is 44 px on one line in a list 768 px and wider, the width from the token', () => {
    const host = draw(<PointRow rank={1} name="Can Öztürk" points={7} deviation={3} href="/people/p-4" />)
    const body = host.querySelector('[data-slot="body"]')!.className.split(' ')
    expect(body).toEqual(expect.arrayContaining(['@min-list-wide/point:min-h-11', '@min-list-wide/point:py-0']))
    expect(host.innerHTML).not.toMatch(/@min-\[/)
    expect(readFileSync(join(process.cwd(), 'src/app/globals.css'), 'utf8')).toMatch(/--container-list-wide:\s*48rem;/)
  })
})
