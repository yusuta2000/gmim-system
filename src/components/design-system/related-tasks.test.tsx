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

  it('not compared with a notice: the newest five, no "Benzer görev yok"', () => {
    const host = draw(<RelatedTasks heading="Son görevler" rows={[1, 2, 3, 4, 5, 6].map((n) => task(n))} total={6} emptyText="Görev yok" />)
    expect(titles(host)).toEqual(['Görev 1', 'Görev 2', 'Görev 3', 'Görev 4', 'Görev 5'])
    expect(host.textContent).not.toContain('Benzer')
  })

  it('a screen can make "Tümü (N)" its own control', () => {
    const host = draw(<RelatedTasks heading="Son görevler" rows={[task(1)]} total={9} emptyText="Görev yok" renderAll={(label) => <a href="?gorevler=ac">{label}</a>} />)
    expect(host.querySelector('a[href="?gorevler=ac"]')?.textContent).toBe('Tümü (9)')
  })
})
