import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { PersonRecord } from '@/components/design-system/person-record'

// Brief §9.7 demo person.
const person = { name: 'Emre Aydın', points: 8, rank: 1, total: 10 }
const breakdown = [
  { label: 'Gözetmenlik (mesai içi)', count: 1, points: 3 },
  { label: 'Staj komisyonu', count: 1, points: 3 },
  { label: 'Tutanak', count: 1, points: 2 },
]
const recentTasks = [
  { title: 'GMI 105 Teknik Resim sınavı gözetmenliği', href: '/tasks/t-1', meta: '27 Kas', value: '3 puan', status: 'approved' as const },
  { title: 'Anabilim dalı toplantı tutanağı', href: '/tasks/t-2', meta: '12 Kas', value: '2 puan', status: 'approved' as const },
]
const upcomingSupervisions = [{ title: 'GMI 211 Termodinamik I', href: '/calendar?exam=e-1', meta: '8 Aralık Salı, 09:30' }]
const contact = [{ label: 'E-posta', value: 'emre.aydin@ornek.test' }]

function draw(ui: React.ReactElement) {
  const host = document.createElement('div')
  host.innerHTML = renderToStaticMarkup(ui)
  return host
}

const sectionNames = (host: HTMLElement) => [...host.querySelectorAll('section')].map((s) => s.getAttribute('aria-label'))

describe('PersonRecord', () => {
  it('draws only the sections it receives', () => {
    // What an Ar.Gör. sees of someone else: name, points and rank only (ADR-0002).
    const other = draw(<PersonRecord {...person} />)
    expect(other.querySelector('h2')?.textContent).toBe('Emre Aydın')
    expect(other.textContent).toContain('8 puan, sıra 1 / 10')
    expect(sectionNames(other)).toEqual([])
    expect(other.textContent).not.toContain('Bu dönem')

    // Their own record: the breakdown only.
    expect(sectionNames(draw(<PersonRecord {...person} breakdown={breakdown} />))).toEqual(['Bu dönem'])

    // A manager: everything, in the canvas order.
    const manager = draw(<PersonRecord {...person} role="Temsilci" breakdown={breakdown} recentTasks={recentTasks} upcomingSupervisions={upcomingSupervisions} contact={contact} />)
    expect(sectionNames(manager)).toEqual(['Bu dönem', 'Son görevler', 'Yaklaşan gözetmenlikler', 'İletişim'])
    expect(manager.textContent).toContain('Temsilci')
    expect(manager.textContent).toContain('emre.aydin@ornek.test')
  })

  it('says the term has no points when the breakdown is empty, and hides it when not given', () => {
    const empty = draw(<PersonRecord {...person} points={0} breakdown={[]} />)
    const section = empty.querySelector('section[aria-label="Bu dönem"]')!
    expect(section.textContent).toBe('Bu dönem puan yok.')
    expect(section.querySelector('[role="table"]')).toBeNull()
    expect(empty.textContent).not.toContain('Toplam')
    expect(draw(<PersonRecord {...person} />).querySelector('section[aria-label="Bu dönem"]')).toBeNull()
  })

  it('totals the breakdown in a last row with tabular points', () => {
    const host = draw(<PersonRecord {...person} breakdown={breakdown} />)
    const rows = [...host.querySelectorAll('[role="row"]')]
    expect(rows.map((r) => [...r.children].map((c) => c.textContent))).toEqual([
      ['Bu dönem', 'Adet', 'Puan'],
      ['Gözetmenlik (mesai içi)', '1', '3'],
      ['Staj komisyonu', '1', '3'],
      ['Tutanak', '1', '2'],
      ['Toplam', '3', '8'],
    ])
    const totalRow = rows.at(-1)!
    expect(totalRow.getAttribute('data-total')).toBe('true')
    // Canvas 12-kisi-kendi and K6: Toplam and its points are 600; the count stays muted regular like the rows above.
    expect([...totalRow.children].map((c) => c.getAttribute('data-strong'))).toEqual(['true', null, 'true'])
    expect(rows[1].children[2].getAttribute('data-numeric')).toBe('true')
    expect(rows[1].children[0].hasAttribute('data-numeric')).toBe(false)
  })

  it('lists recent tasks as rows that open the task, at most five', () => {
    const many = Array.from({ length: 7 }, (_, i) => ({ title: `Görev ${i + 1}`, href: `/tasks/t-${i + 1}`, meta: '27 Kas', status: 'approved' as const }))
    const host = draw(<PersonRecord {...person} recentTasks={many} upcomingSupervisions={[]} />)
    const tasks = host.querySelector('section[aria-label="Son görevler"]')!
    expect([...tasks.querySelectorAll('a')].map((a) => a.getAttribute('href'))).toEqual(['/tasks/t-1', '/tasks/t-2', '/tasks/t-3', '/tasks/t-4', '/tasks/t-5'])
    // An empty list is one muted line, not a missing section.
    expect(host.querySelector('section[aria-label="Yaklaşan gözetmenlikler"]')?.textContent).toContain('Yaklaşan gözetmenlik yok.')
  })

  it('does not write the Ar.Gör. role under the name', () => {
    expect(draw(<PersonRecord {...person} role="Ar.Gör." />).textContent).not.toContain('Ar.Gör.')
  })

  it('writes the points without a rank for someone who is not ranked, and no figure without points', () => {
    // A passive person (a manager's view) has points but no place in the order; the Dekan is shown to an Ar.Gör by name only.
    expect(draw(<PersonRecord name="Pasif Kişi" points={5} rank={null} total={10} />).textContent).toContain('5 puan, sırada değil')
    const nameOnly = draw(<PersonRecord name="Özcan Arslan" />)
    expect(nameOnly.querySelector('h2')?.textContent).toBe('Özcan Arslan')
    expect(nameOnly.textContent).not.toContain('puan')
  })
})
