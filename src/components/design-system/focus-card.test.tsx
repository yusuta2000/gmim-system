import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { FocusCard } from '@/components/design-system/focus-card'

// Brief §9.4 demo: the most urgent job waiting for an answer.
const job = {
  title: 'GEM 312E Gemi Makineleri II final sınavı gözetmenliği, kağıt toplama ve tutanak hazırlığı',
  href: '/tasks/t-1',
  meta: 'Gözetmenlik, 5 puan',
  figure: '11 Aralık Cuma',
  detail: '17:30 ile 19:30 arası, Tuzla Kampüsü B-204',
  secondary: { label: 'Reddet', onClick: () => undefined },
  primary: { label: 'Kabul et', onClick: () => undefined },
}

function draw(ui: React.ReactElement) {
  const host = document.createElement('div')
  host.innerHTML = renderToStaticMarkup(ui)
  return host
}

describe('FocusCard', () => {
  it('gives both focus links a 44 px touch target', () => {
    const host = draw(<FocusCard {...job} moreHref="/tasks" moreCount={2} />)
    for (const link of host.querySelectorAll('a')) {
      expect([...link.classList]).toContain('any-pointer-coarse:min-h-11')
    }
  })

  it('shows one line when empty', () => {
    const host = draw(<FocusCard />)
    expect(host.textContent).toBe('Yanıt bekleyen işiniz yok.')
    expect(host.querySelector('section')).toBeNull()
    expect(host.querySelector('button')).toBeNull()
    expect(draw(<FocusCard emptyText="Onay bekleyen iş yok." />).textContent).toBe('Onay bekleyen iş yok.')
  })

  it("shows the more link as 'N iş daha yanıt bekliyor'", () => {
    const host = draw(<FocusCard {...job} moreHref="/tasks?status=assigned" moreCount={2} />)
    const more = [...host.querySelectorAll('a')].find((a) => a.getAttribute('href') === '/tasks?status=assigned')!
    expect(more.textContent).toBe('2 iş daha yanıt bekliyor')
    // No more link when nothing else waits.
    expect(draw(<FocusCard {...job} moreHref="/tasks" moreCount={0} />).textContent).not.toContain('iş daha')
  })

  it('opens the record from the title and decides with Reddet and Kabul et', () => {
    const host = draw(<FocusCard {...job} />)
    const card = host.querySelector('section')!
    expect(card.getAttribute('aria-label')).toBe('Yanıt bekleyen iş')
    const title = card.querySelector('a')!
    expect(title.getAttribute('href')).toBe('/tasks/t-1')
    expect(title.textContent).toBe(job.title)
    expect(card.textContent).toContain('Gözetmenlik, 5 puan')
    expect(card.textContent).toContain('11 Aralık Cuma')
    expect(card.textContent).toContain(job.detail)
    expect([...card.querySelectorAll('button')].map((b) => [b.textContent, b.getAttribute('data-emphasis')])).toEqual([
      ['Reddet', 'secondary'],
      ['Kabul et', 'primary'],
    ])
  })

  it('draws Kabul et as secondary while another surface owns the primary button', () => {
    // Brief §9.9 K3: with Peek open, the inbox card must not compete with the record's own primary button.
    const host = draw(<FocusCard {...job} muted />)
    expect(host.querySelector('[data-emphasis="primary"]')).toBeNull()
    expect([...host.querySelectorAll('button')].map((b) => b.textContent)).toEqual(['Reddet', 'Kabul et'])
  })

  it("names its region and words the more link for a manager's queue", () => {
    // Inbox D1: a manager's focus is an exam that misses a supervisor or a report awaiting approval.
    const host = draw(<FocusCard {...job} label="Gözetmeni eksik sınav" moreHref="/calendar" moreCount={1} moreLabel="1 sınavda daha gözetmen eksik" />)
    expect(host.querySelector('section')!.getAttribute('aria-label')).toBe('Gözetmeni eksik sınav')
    expect([...host.querySelectorAll('a')].find((a) => a.getAttribute('href') === '/calendar')!.textContent).toBe('1 sınavda daha gözetmen eksik')
  })
})
