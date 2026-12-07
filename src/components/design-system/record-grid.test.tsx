import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { RecordGrid } from '@/components/design-system/record-grid'

// Brief §9.3 demo record.
const record = {
  title: 'GEM 312E Gemi Makineleri II final sınavı gözetmenliği, kağıt toplama ve tutanak hazırlığı',
  kind: 'Gözetmenlik, mesai dışı',
  keyRows: [
    { label: 'Ne zaman', value: '11 Aralık 2026 Cuma', detail: '17:30 ile 19:30 arası' },
    { label: 'Nerede', value: 'Tuzla Kampüsü, B-204' },
  ],
  rows: [
    { label: 'Atayan', value: 'Zeynep Arslan' },
    { label: 'Puan', value: '5 puan' },
  ],
}

function draw(ui: React.ReactElement) {
  const host = document.createElement('div')
  host.innerHTML = renderToStaticMarkup(ui)
  return host
}

describe('RecordGrid', () => {
  // DESIGN.md "Ölçüler yalnız token'lardan" (mutabakat #34): the fixed label column is the --key-w token (96 px phone,
  // 112 px desktop, globals.css), never a number in the part.
  it('takes its label column width from the --key-w token', () => {
    const grid = draw(<RecordGrid {...record} />).querySelector('dl')!.className
    expect(grid).toContain('grid-cols-key')
    expect(grid).not.toMatch(/\d+px/)
  })

  // E3.6 review 19: the label column and value column are one utility (globals.css), so the record grid, the person
  // record and the record skeleton cannot drift apart. No part writes the columns by hand.
  it('is the one place the label and value columns are written', () => {
    const css = readFileSync(join(process.cwd(), 'src/app/globals.css'), 'utf8')
    expect(css).toMatch(/@utility grid-cols-key \{\s*grid-template-columns: var\(--key-w\) minmax\(0, 1fr\);/)
    for (const part of ['record-grid.tsx', 'person-record.tsx', 'skeletons.tsx']) {
      const source = readFileSync(join(process.cwd(), 'src/components/design-system', part), 'utf8')
      expect(source, part).toContain('grid-cols-key')
      expect(source, part).not.toContain('grid-cols-[var(--key-w)')
    }
  })

  it('renders key rows first and other rows after in one grid', () => {
    const host = draw(<RecordGrid {...record} status="assigned" perspective="self" description="Kağıtlar sınav bitiminde bölüm sekreterliğine teslim edilir." />)
    // One property grid: every label and value is a child of the same <dl>.
    const grids = host.querySelectorAll('dl')
    expect(grids).toHaveLength(1)
    const labels = [...grids[0].querySelectorAll('dt')].map((dt) => dt.textContent)
    expect(labels).toEqual(['Ne zaman', 'Nerede', 'Atayan', 'Puan', 'Açıklama'])
    const kinds = [...grids[0].querySelectorAll('dt')].map((dt) => dt.getAttribute('data-row'))
    expect(kinds).toEqual(['key', 'key', 'other', 'other', 'other'])
    // ADR-0017 3-B: no extra space between the key rows and the rest.
    expect(grids[0].querySelectorAll('[data-after-key]')).toHaveLength(0)
    expect(grids[0].innerHTML).not.toContain('mt-5')
    // The detail joins its key value on the same line.
    expect(grids[0].querySelector('dd')?.textContent).toBe('11 Aralık 2026 Cuma, 17:30 ile 19:30 arası')
  })

  it('sets every value in one role: key rows lead only by order (ADR-0017 3-B)', () => {
    const host = draw(<RecordGrid {...record} description="Not" />)
    const values = [...host.querySelectorAll('dd')]
    expect(values).toHaveLength(5)
    // Each value cell carries the body role itself, and nothing inside it sets another role.
    for (const dd of values) {
      expect(dd.classList.contains('text-body'), dd.textContent!).toBe(true)
      expect(dd.querySelector('[class*="text-key-value"], [class*="text-meta"]'), dd.textContent!).toBeNull()
    }
    expect(host.innerHTML).not.toContain('text-key-value')
  })

  it('has no tabular-nums on text values like B-204', () => {
    const host = draw(<RecordGrid {...record} />)
    const place = [...host.querySelectorAll('dd')].find((dd) => dd.textContent?.includes('Tuzla'))!
    // Proportional figures (brief §9.1): no tabular numerals anywhere in the record grid.
    expect(host.innerHTML).not.toContain('tabular-nums')
    // The visible text is untouched (search, copy and screen readers get B-204); the code is kept on one line.
    expect(place.textContent).toBe('Tuzla Kampüsü, B-204')
    expect([...place.querySelectorAll('[data-slot="code"]')].map((code) => code.textContent)).toEqual(['B-204'])
  })

  it('keeps Turkish codes whole but leaves time ranges alone', () => {
    const host = draw(<RecordGrid {...record} keyRows={[{ label: 'Nerede', value: 'Şile Kampüsü, Ş-12 ve İ-3' }, { label: 'Saat', value: '10:00-12:00' }]} />)
    const [place, time] = [...host.querySelectorAll('dd')]
    expect(place.textContent).toBe('Şile Kampüsü, Ş-12 ve İ-3')
    expect([...place.querySelectorAll('[data-slot="code"]')].map((code) => code.textContent)).toEqual(['Ş-12', 'İ-3'])
    expect(time.textContent).toBe('10:00-12:00')
    expect(time.querySelector('[data-slot="code"]')).toBeNull()
  })

  it('heads the record with a focusable title and the waiting tag before the kind', () => {
    const host = draw(<RecordGrid {...record} titleId="kayit-baslik" status="assigned" perspective="self" />)
    const heading = host.querySelector('h2')!
    expect(heading.id).toBe('kayit-baslik')
    expect(heading.getAttribute('tabindex')).toBe('-1')
    const head = host.querySelector('[data-slot="record-meta"]')!
    expect(head.firstElementChild?.hasAttribute('data-tag')).toBe(true)
    expect(head.textContent).toBe('Yanıtınızı bekliyorGözetmenlik, mesai dışı')
  })

  it('writes a finished status as coloured text in the badge row, without a box', () => {
    const host = draw(<RecordGrid {...record} status="approved" perspective="self" origin="assignment" />)
    const head = host.querySelector('[data-slot="record-meta"]')!
    expect(head.querySelector('[data-tag]')).toBeNull()
    expect(head.querySelector('[data-status="approved"]')?.textContent).toBe('Kabul ettiniz')
  })

  it('cuts a long title at three lines unless fullTitle is set', () => {
    expect(draw(<RecordGrid {...record} />).querySelector('h2')?.getAttribute('data-clamp')).toBe('3')
    expect(draw(<RecordGrid {...record} fullTitle />).querySelector('h2')?.hasAttribute('data-clamp')).toBe(false)
  })

  it('titles a whole-page record with the page heading and a panel record with h2', () => {
    // The phone record page has no other h1 (axe page-has-heading-one); the panel sits beside a page that has its own.
    const page = draw(<RecordGrid {...record} headingLevel={1} />)
    expect(page.querySelector('h1')?.textContent).toBe(record.title)
    expect(page.querySelector('h2')).toBeNull()
    expect(draw(<RecordGrid {...record} />).querySelector('h2')?.textContent).toBe(record.title)
  })
})
