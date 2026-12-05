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
    expect(other.textContent).toContain('8 puan')
    expect(other.textContent).toContain('Görev sırası 1 / 10')
    expect(sectionNames(other)).toEqual([])
    expect(other.textContent).not.toContain('Bu dönem')

    // Their own record: the breakdown only.
    expect(sectionNames(draw(<PersonRecord {...person} breakdown={breakdown} />))).toEqual(['Onaylı görevler (tüm kayıtlar)'])

    // A manager: everything, in the canvas order.
    const manager = draw(<PersonRecord {...person} role="Temsilci" breakdown={breakdown} recentTasks={recentTasks} upcomingSupervisions={upcomingSupervisions} contact={contact} />)
    expect(sectionNames(manager)).toEqual(['Onaylı görevler (tüm kayıtlar)', 'Son görevler', 'Yaklaşan gözetmenlikler', 'İletişim'])
    expect(manager.textContent).toContain('Temsilci')
    expect(manager.textContent).toContain('emre.aydin@ornek.test')
  })

  // E3 bilet 06: the Görevlendirme sırası's facts as labelled properties, in its own column words (impeccable choice).
  it('draws the fairness facts as labelled properties, only when they are given', () => {
    const fair = draw(<PersonRecord {...person} deviation={-115} periodTaskCount={66} lastTaskDate="2026-12-03T00:00:00.000Z" />)
    const facts = [...fair.querySelectorAll('[data-slot="fairness"] div')].map((pair) => [pair.querySelector('dt')?.textContent, pair.querySelector('dd')?.textContent])
    expect(facts).toEqual([
      ['Paydan sapma', '−115, eşit payın 115 puan altında'],
      ['Bu dönemki görev', '66'],
      ['Son görev', '3 Ara 2026'],
    ])
    expect(draw(<PersonRecord {...person} deviation={3} periodTaskCount={0} lastTaskDate={null} />).querySelector('[data-slot="fairness"]')?.textContent).toContain('Yok')
    expect(draw(<PersonRecord {...person} />).querySelector('[data-slot="fairness"]')).toBeNull()
  })

  it('draws the permanent duties only for a reader who was sent them', () => {
    const duties = draw(<PersonRecord {...person} permanentDuties={[{ name: 'Laboratuvar sorumlusu', description: 'B blok' }]} />)
    const section = duties.querySelector('section[aria-label="Daimi görevler"]')!
    expect(section.textContent).toContain('Laboratuvar sorumlusu')
    expect(section.textContent).toContain('B blok')
    expect(draw(<PersonRecord {...person} permanentDuties={[]} />).textContent).toContain('Daimi görev yok.')
    expect(draw(<PersonRecord {...person} />).querySelector('section[aria-label="Daimi görevler"]')).toBeNull()
  })

  it('keeps the spec order: points, breakdown, tasks, supervisions, duties, contact', () => {
    const all = draw(<PersonRecord {...person} deviation={1} periodTaskCount={1} lastTaskDate={null} breakdown={breakdown} tasks={<section aria-label="Bu dönemin görevleri" />} upcomingSupervisions={upcomingSupervisions} permanentDuties={[]} contact={contact} />)
    expect(sectionNames(all)).toEqual(['Onaylı görevler (tüm kayıtlar)', 'Bu dönemin görevleri', 'Yaklaşan gözetmenlikler', 'Daimi görevler', 'İletişim'])
  })

  it('explains that there are no approved tasks when the breakdown is empty, and hides it when not given', () => {
    const empty = draw(<PersonRecord {...person} points={0} breakdown={[]} />)
    const section = empty.querySelector('section[aria-label="Onaylı görevler (tüm kayıtlar)"]')!
    expect(section.textContent).toContain('Onaylı görev yok.')
    expect(section.querySelector('table')).toBeNull()
    expect(empty.textContent).not.toContain('Toplam')
    expect(draw(<PersonRecord {...person} breakdown={[]} />).textContent).toContain('Döküm toplamı ile toplam puan farklı olabilir.')
    expect(draw(<PersonRecord {...person} />).querySelector('section[aria-label="Onaylı görevler (tüm kayıtlar)"]')).toBeNull()
  })

  it('totals the breakdown in a last row with tabular points', () => {
    const host = draw(<PersonRecord {...person} breakdown={breakdown} />)
    const rows = [...host.querySelectorAll('tr')]
    expect(rows.map((r) => [...r.children].map((c) => c.textContent))).toEqual([
      ['Barem', 'Adet', 'Puan'],
      ['Gözetmenlik (mesai içi)', '1', '3'],
      ['Staj komisyonu', '1', '3'],
      ['Tutanak', '1', '2'],
      ['Döküm toplamı', '3', '8'],
    ])
    expect(host.querySelector('tfoot th[scope="row"]')?.textContent).toBe('Döküm toplamı')
    expect(host.querySelector('tbody th[scope="row"]')?.textContent).toBe('Gözetmenlik (mesai içi)')
    expect(host.textContent).not.toContain('farklı olabilir')
    expect(draw(<PersonRecord {...person} points={10} breakdown={breakdown} />).textContent).toContain('Döküm toplamı ile toplam puan farklı olabilir.')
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
    const passive = draw(<PersonRecord name="Pasif Kişi" points={5} rank={null} total={10} />)
    expect(passive.textContent).toContain('5 puan')
    expect(passive.textContent).toContain('Sırada değil')
    const nameOnly = draw(<PersonRecord name="Özcan Arslan" />)
    expect(nameOnly.querySelector('h2')?.textContent).toBe('Özcan Arslan')
    expect(nameOnly.textContent).not.toContain('puan')
  })
})
