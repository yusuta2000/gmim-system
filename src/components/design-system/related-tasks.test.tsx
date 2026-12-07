import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { RelatedTasks, type RelatedTaskRow } from '@/components/design-system/related-tasks'

const task = (n: number, similar = false): RelatedTaskRow => ({ title: `Görev ${n}`, href: `/tasks/t-${n}`, meta: 'Rapor, 27 Kas', value: '2 puan', status: 'approved', similar })

function draw(ui: React.ReactElement) {
  const host = document.createElement('div')
  host.innerHTML = renderToStaticMarkup(ui)
  return host
}
const titles = (host: HTMLElement) => [...host.querySelectorAll('[data-slot="title"]')].map((title) => title.textContent)

describe('RelatedTasks', () => {
  it('is a section named by its heading', () => {
    const host = draw(<RelatedTasks heading="Emre Aydın'ın son görevleri" rows={[task(1)]} total={1} emptyText="Görev yok" />)
    const section = host.querySelector('section')!
    expect(host.querySelector(`#${section.getAttribute('aria-labelledby')}`)?.textContent).toBe("Emre Aydın'ın son görevleri")
  })

  // DESIGN.md (bölüm etiketi → ilk satır 8 px, mutabakat #41): the label keeps SectionLabel's own 8 px under it, and the
  // "Tümü (N)" button beside it bleeds past the label's line instead of making the row a control tall.
  it('keeps 8 px from the label to the first row, with "Tümü (N)" beside it', () => {
    const host = draw(<RelatedTasks heading="Son görevler" rows={[task(1)]} total={9} emptyText="Görev yok" onExpand={() => {}} />)
    const label = host.querySelector('h2')!
    expect(label.className.split(' ')).toContain('mb-2')
    const head = label.parentElement!.className.split(' ')
    expect(head.filter((name) => /^(mb-|min-h-)/.test(name))).toEqual([])
    expect(host.querySelector('button')!.className).toContain('-my-[calc((var(--control-h)-var(--lh-section-label))/2)]')
  })

  it('not compared with a notice: the newest five, no "Benzer görev yok"', () => {
    const host = draw(<RelatedTasks heading="Son görevler" rows={[1, 2, 3, 4, 5, 6].map((n) => task(n))} total={6} emptyText="Görev yok" />)
    expect(titles(host)).toEqual(['Görev 1', 'Görev 2', 'Görev 3', 'Görev 4', 'Görev 5'])
    expect(host.textContent).not.toContain('Benzer')
  })

  it('"Tümü (N)" is a closed disclosure when the screen can open it, plain words otherwise', () => {
    const closed = draw(<RelatedTasks heading="Son görevler" rows={[task(1)]} total={9} emptyText="Görev yok" onExpand={() => {}} />)
    const button = closed.querySelector('button')!
    expect(button.textContent).toBe('Tümü (9)')
    expect(button.getAttribute('aria-expanded')).toBe('false')
    expect(draw(<RelatedTasks heading="Son görevler" rows={[task(1)]} total={9} emptyText="Görev yok" />).querySelector('button')).toBeNull()
  })

  it('a similar task says "Benzer" in words, not as a status: no status colour, so it is not read as "Onay bekliyor"', () => {
    const host = draw(<RelatedTasks heading="Son görevler" rows={[task(1, true), task(2)]} total={2} compared emptyText="Görev yok" />)
    const marks = [...host.querySelectorAll('[data-slot="mark"]')]
    expect(marks.map((mark) => mark.textContent)).toEqual(['Benzer'])
    expect(marks[0].hasAttribute('data-status')).toBe(false)
    expect(marks[0].className).toContain('text-meta')
  })

  it('open: every row given, a search, the pages and "Daralt"', () => {
    const open = { search: 'rapor', onSearch: () => {}, page: 2, pageCount: 3, onPage: () => {}, onCollapse: () => {} }
    const host = draw(<RelatedTasks heading="Son görevler" rows={[1, 2, 3, 4, 5, 6, 7].map((n) => task(n, n === 1))} total={45} compared emptyText="Görev yok" expanded={open} />)
    expect(titles(host)).toHaveLength(7)
    const toggle = host.querySelector('button[aria-expanded]')!
    expect(toggle.textContent).toBe('Daralt')
    expect(toggle.getAttribute('aria-expanded')).toBe('true')
    expect(host.querySelector<HTMLInputElement>('input[type="search"]')?.value).toBe('rapor')
    expect(host.querySelector('nav')?.textContent).toContain('Sayfa 2 / 3')
  })

  it('a typed search has its own clear button, in place of the browser\'s; an empty one has none', () => {
    const open = { search: 'rapor', onSearch: () => {}, page: 1, pageCount: 1, onPage: () => {}, onCollapse: () => {} }
    const clear = (host: HTMLElement) => host.querySelector('button[aria-label="Aramayı temizle"]')
    expect(clear(draw(<RelatedTasks heading="Son görevler" rows={[task(1)]} total={1} emptyText="Görev yok" expanded={open} />))?.getAttribute('type')).toBe('button')
    expect(clear(draw(<RelatedTasks heading="Son görevler" rows={[task(1)]} total={1} emptyText="Görev yok" expanded={{ ...open, search: '' }} />))).toBeNull()
  })

  it('open with a search that finds nothing says so', () => {
    const open = { search: 'xyz', onSearch: () => {}, page: 1, pageCount: 0, onPage: () => {}, onCollapse: () => {} }
    const host = draw(<RelatedTasks heading="Son görevler" rows={[]} total={0} compared emptyText="Görev yok" expanded={open} />)
    expect(host.textContent).toContain('Aramaya uyan görev yok')
    expect(host.textContent).not.toContain('Benzer görev yok')
  })
})
