import { act } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { MonthGrid, type MonthGridEvent, type MonthGridProps } from '@/components/design-system/month-grid'
import { click, render, type Rendered } from '@/test/render'

// Canvas AyIzgara demo data (docs/design/tuval/AyIzgara.dc.html): today 1 December 2026, the selected day 11 December.
const events: MonthGridEvent[] = [
  { id: 'e1', date: '2026-11-27', time: '13:30', label: 'GMI 105', title: 'GMI 105 Teknik Resim', place: 'Tuzla Kampüsü A-101' },
  { id: 'e2', date: '2026-12-08', time: '09:30', label: 'GMI 211', title: 'GMI 211 Termodinamik I', place: 'Tuzla Kampüsü A-101', missing: 1 },
  { id: 'e3', date: '2026-12-11', time: '09:30', label: 'MAT 103', title: 'MAT 103 Matematik I', place: 'Tuzla Kampüsü A-201', missing: 1 },
  { id: 'e4', date: '2026-12-11', time: '17:30', label: 'GEM 312E', title: 'GEM 312E Gemi Makineleri II', place: 'Tuzla Kampüsü B-204', tone: 'own' },
  { id: 'e5', date: '2026-12-15', time: '13:30', label: 'GEM 221', title: 'GEM 221 Mukavemet', place: 'Tuzla Kampüsü B-105' },
]

// Break-ui case: five exams on one day.
const busyDay: MonthGridEvent[] = ['09:00', '10:30', '12:00', '14:00', '16:30'].map((time, i) => ({ id: `b${i}`, date: '2026-12-18', time, label: `FIZ 10${i}`, title: `FIZ 10${i} Fizik` }))

function props(over: Partial<MonthGridProps> = {}): MonthGridProps {
  return {
    month: { year: 2026, month: 12 },
    events,
    selectedDay: '2026-12-11',
    today: '2026-12-01',
    view: 'month',
    onSelectDay: () => undefined,
    onMonthChange: () => undefined,
    onToday: () => undefined,
    onViewChange: () => undefined,
    ...over,
  }
}

let view: Rendered | undefined
afterEach(async () => { await view?.unmount(); view = undefined })

const desktop = () => view!.container.querySelector('[data-layout="desktop"]')!
const phone = () => view!.container.querySelector('[data-layout="phone"]')!
const desktopCell = (day: string) => desktop().querySelector(`[data-cell="${day}"]`)!

describe('MonthGrid', () => {
  it('enlarges calendar days, view buttons and exam links for touch', async () => {
    view = await render(<MonthGrid {...props({ events: [...events, ...busyDay], eventHref: (event) => `/calendar/exams/${event.id}` })} />)
    const cell = desktopCell('2026-12-18')
    for (const button of [desktop().querySelector('[aria-label="Görünüm"] button')!, cell.querySelector('[data-day]')!]) {
      expect([...button.classList]).toEqual(expect.arrayContaining(['any-pointer-coarse:h-11', 'any-pointer-coarse:min-w-11']))
    }
    for (const target of [...cell.querySelectorAll('a'), cell.querySelector('button:last-child')!]) {
      expect([...target.classList]).toContain('any-pointer-coarse:min-h-11')
    }
    expect([...phone().querySelector('[data-part="event-block"] > span')!.classList]).toContain('lg:not-any-pointer-coarse:py-2.5')
  })

  it("shows at most three blocks and 'N tane daha'", async () => {
    view = await render(<MonthGrid {...props({ events: [...events, ...busyDay] })} />)
    const cell = desktopCell('2026-12-18')
    expect(cell.querySelectorAll('[data-part="event-block"]')).toHaveLength(3)
    expect(cell.textContent).toContain('2 tane daha')
    // A day with two exams shows both and no "more" line.
    const eleven = desktopCell('2026-12-11')
    expect(eleven.querySelectorAll('[data-part="event-block"]')).toHaveLength(2)
    expect(eleven.textContent).not.toContain('tane daha')
  })

  it("marks the user's own exam with the own tone", async () => {
    view = await render(<MonthGrid {...props()} />)
    const blocks = [...desktopCell('2026-12-11').querySelectorAll('[data-part="event-block"]')]
    expect(blocks.map((b) => b.getAttribute('data-tone'))).toEqual(['default', 'own'])
    expect(blocks[1].getAttribute('aria-label')).toBe('17:30 GEM 312E Gemi Makineleri II')
  })

  it("shows '1 eksik' only when the data says so", async () => {
    view = await render(<MonthGrid {...props()} />)
    const [maths, ship] = desktopCell('2026-12-11').querySelectorAll('[data-part="event-block"]')
    expect(maths.querySelector('[data-slot="missing"]')?.textContent).toBe('1 eksik')
    expect(maths.getAttribute('aria-label')).toBe('09:30 MAT 103 Matematik I, 1 gözetmen eksik')
    expect(ship.querySelector('[data-slot="missing"]')).toBeNull()
    // A user's data has no missing count, so nothing about supervisors is drawn (DESIGN.md: never to an Ar.Gör.).
    await view.unmount()
    view = await render(<MonthGrid {...props({ events: events.map(({ missing: _missing, ...event }) => event) })} />)
    expect(view.container.querySelector('[data-slot="missing"]')).toBeNull()
    expect(view.container.textContent).not.toContain('eksik')
    // The phone list under the selected day says it in words.
    await view.unmount()
    view = await render(<MonthGrid {...props()} />)
    expect(phone().querySelector('section')?.textContent).toContain('Tuzla Kampüsü A-201, 1 gözetmen eksik')
  })

  it("lists only the selected day's exams under the phone grid", async () => {
    view = await render(<MonthGrid {...props()} />)
    const section = phone().querySelector('section')!
    expect(section.querySelector('h3')?.textContent).toBe('11 Aralık Cuma')
    expect([...section.querySelectorAll('[data-part="event-block"]')].map((e) => e.getAttribute('title'))).toEqual(['09:30 MAT 103 Matematik I, 1 gözetmen eksik', '17:30 GEM 312E Gemi Makineleri II'])
    await view.unmount()
    view = await render(<MonthGrid {...props({ selectedDay: '2026-12-02' })} />)
    expect(phone().querySelector('section')?.textContent).toContain('Bu gün kayıt yok.')
  })

  it('moves day focus with arrow keys', async () => {
    const onSelectDay = vi.fn()
    view = await render(<MonthGrid {...props({ onSelectDay })} />)
    const grid = phone().querySelector('[role="grid"]')!
    const day = (d: string) => grid.querySelector<HTMLElement>(`[data-day="${d}"]`)!
    // One tab stop: the selected day.
    expect([...grid.querySelectorAll('[tabindex="0"]')].map((el) => el.getAttribute('data-day'))).toEqual(['2026-12-11'])
    const press = async (key: string) => {
      const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
      await act(async () => { document.activeElement!.dispatchEvent(event) })
      return event
    }
    day('2026-12-11').focus()
    await press('ArrowRight')
    expect(document.activeElement?.getAttribute('data-day')).toBe('2026-12-12')
    await press('ArrowDown')
    expect(document.activeElement?.getAttribute('data-day')).toBe('2026-12-19')
    await press('ArrowLeft')
    await press('ArrowUp')
    expect(document.activeElement?.getAttribute('data-day')).toBe('2026-12-11')
    await press('Home')
    expect(document.activeElement?.getAttribute('data-day')).toBe('2026-12-07')
    await press('End')
    expect(document.activeElement?.getAttribute('data-day')).toBe('2026-12-13')
    expect([...grid.querySelectorAll('[tabindex="0"]')].map((el) => el.getAttribute('data-day'))).toEqual(['2026-12-13'])
    // Past the month's edge there is no day: the key is left to the browser (it scrolls).
    day('2026-12-01').focus()
    expect((await press('ArrowUp')).defaultPrevented).toBe(false)
    expect(document.activeElement?.getAttribute('data-day')).toBe('2026-12-01')
    // Moving focus does not select; a press does.
    expect(onSelectDay).not.toHaveBeenCalled()
    await click(day('2026-12-08'))
    expect(onSelectDay).toHaveBeenCalledWith('2026-12-08')
  })

  it('uses tabular numbers only for day numbers and times', async () => {
    for (const v of ['month', 'week', 'list'] as const) {
      view = await render(<MonthGrid {...props({ view: v })} />)
      const numeric = [...view.container.querySelectorAll('[data-numeric="true"]')]
      expect(numeric.length).toBeGreaterThan(0)
      for (const el of numeric) expect(el.textContent).toMatch(/^(\d{1,2}|\d{2}:\d{2})$/)
      // Names, places and headings are text.
      for (const el of view.container.querySelectorAll('h2, h3, [role="columnheader"], [data-slot="missing"]')) expect(el.closest('[data-numeric]')).toBeNull()
      await view.unmount()
      view = undefined
    }
  })

  it('places week blocks by time and shows every exam of a busy day', async () => {
    view = await render(<MonthGrid {...props({ view: 'week', selectedDay: '2026-12-18', events: [...events, ...busyDay] })} />)
    expect(desktop().querySelector('h2')?.textContent).toBe('14 ile 20 Aralık 2026')
    const column = desktop().querySelector<HTMLElement>('[data-week-day="2026-12-18"]')!
    const blocks = [...column.querySelectorAll<HTMLElement>('[data-part="event-block"]')]
    expect(blocks).toHaveLength(5)
    // 09:00 is one hour after 08:00 at 44px an hour; a block without an end lasts two hours.
    expect([...column.parentElement!.classList]).toContain('[--week-hour:44px]')
    expect(blocks[0].style.top).toBe('calc(1 * var(--week-hour))')
    expect(blocks[0].style.height).toBe('calc(2 * var(--week-hour))')
  })

  it('gives short and simultaneous week exams room for 44 px targets', async () => {
    view = await render(<MonthGrid {...props({
      view: 'week',
      events: [
        { ...events[0], id: 'early', date: '2026-12-11', time: '09:00', endTime: '09:30' },
        { ...events[0], id: 'same', date: '2026-12-11', time: '09:00', endTime: '09:30' },
        { ...events[0], id: 'next', date: '2026-12-11', time: '09:30', endTime: '10:00' },
      ],
    })} />)
    const column = desktop().querySelector<HTMLElement>('[data-week-day="2026-12-11"]')!
    const [early, same, next] = column.querySelectorAll<HTMLElement>('[data-part="event-block"]')
    expect([...column.parentElement!.classList]).toContain('any-pointer-coarse:[--week-hour:88px]')
    expect([...column.classList]).toContain('any-pointer-coarse:min-w-[calc(var(--week-lanes)*2.75rem+1px)]')
    expect(column.style.getPropertyValue('--week-lanes')).toBe('2')
    expect(early.style.height).toBe('calc(0.5 * var(--week-hour))')
    expect(next.style.top).toBe('calc(1.5 * var(--week-hour))')
    expect(same.style.left).toBe('50%')
  })

  it('steps a week across the month edge in the week view', async () => {
    const onSelectDay = vi.fn()
    const onMonthChange = vi.fn()
    view = await render(<MonthGrid {...props({ view: 'week', selectedDay: '2026-12-29', onSelectDay, onMonthChange })} />)
    await click(desktop().querySelector('[aria-label="Sonraki hafta"]')!)
    expect(onMonthChange).toHaveBeenCalledWith({ year: 2027, month: 1 })
    expect(onSelectDay).toHaveBeenCalledWith('2027-01-05')
  })

  it('lists the month by day and says when it is empty', async () => {
    view = await render(<MonthGrid {...props({ view: 'list' })} />)
    expect([...desktop().querySelectorAll('h3')].map((h) => h.textContent)).toEqual(['8 Aralık Salı', '11 Aralık Cuma', '15 Aralık Salı'])
    await view.unmount()
    view = await render(<MonthGrid {...props({ view: 'list', month: { year: 2027, month: 2 } })} />)
    expect(desktop().textContent).toContain('Bu ay kayıt yok.')
  })

  it('opens an event through its link', async () => {
    const onOpenEvent = vi.fn()
    view = await render(<MonthGrid {...props({ eventHref: (e) => `/calendar/exams/${e.id}`, onOpenEvent })} />)
    const block = desktopCell('2026-12-08').querySelector('[data-part="event-block"]')!
    expect(block.getAttribute('href')).toBe('/calendar/exams/e2')
  })

  // Spec 2026-12-03: tasks are all-day events at the top of their day, and an event opens a card in place.
  const task: MonthGridEvent = { id: 't1', date: '2026-12-11', time: '', allDay: true, kind: 'task', label: 'MÜDEK raporu', title: 'MÜDEK raporu' }
  const card = (event: MonthGridEvent) => ({ body: <p>Ayrıntı {event.id}</p>, action: { label: 'Düzenle', href: `/calendar/exams/${event.id}`, icon: 'edit' as const } })

  it('puts a task first in its day with no time and counts it as a task', async () => {
    view = await render(<MonthGrid {...props({ events: [...events, task] })} />)
    const blocks = [...desktopCell('2026-12-11').querySelectorAll('[data-part="event-block"]')]
    expect(blocks.map((block) => block.getAttribute('data-kind'))).toEqual(['task', 'exam', 'exam'])
    expect(blocks[0].textContent).toBe('MÜDEK raporu')
    expect(blocks[0].getAttribute('aria-label')).toBe('Tüm gün MÜDEK raporu')
    expect(desktopCell('2026-12-11').querySelector('[data-day]')!.getAttribute('aria-label')).toBe('11 Aralık Cuma, 2 sınav, 1 görev')
    expect(phone().querySelector('section')!.textContent).toContain('Tüm gün')
  })

  it('shows tasks in an all-day row above the hours in the week view', async () => {
    view = await render(<MonthGrid {...props({ events: [...events, task], view: 'week' })} />)
    expect(desktop().querySelector('[data-all-day="2026-12-11"]')!.textContent).toBe('MÜDEK raporu')
    expect(desktop().querySelector('[data-week-day="2026-12-11"]')!.querySelectorAll('[data-part="event-block"]')).toHaveLength(2)
  })

  it('opens the card beside the event, with its action and Kapat, and closes it with Escape', async () => {
    view = await render(<MonthGrid {...props({ eventCard: card })} />)
    const block = desktopCell('2026-12-08').querySelector<HTMLButtonElement>('[data-part="event-block"]')!
    expect(block.tagName).toBe('BUTTON')
    await click(block)
    const opened = document.querySelector('[data-part="event-card"]')!
    expect(opened.getAttribute('role')).toBe('dialog')
    expect(opened.querySelector('h2')!.textContent).toBe('GMI 211 Termodinamik I')
    expect(opened.textContent).toContain('Ayrıntı e2')
    expect(opened.querySelector('a[aria-label="Düzenle"]')!.getAttribute('href')).toBe('/calendar/exams/e2')
    expect(opened.querySelector('button[aria-label="Kapat"]')).not.toBeNull()
    await act(async () => { document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })) })
    expect(document.querySelector('[data-part="event-card"][data-state="open"]')).toBeNull()
  })

  it('opens the same card as a sheet from the phone list', async () => {
    view = await render(<MonthGrid {...props({ eventCard: card })} />)
    await click(phone().querySelector('[data-part="event-block"]')!)
    const sheet = document.querySelector('[role="dialog"]')!
    expect(sheet.textContent).toContain('MAT 103 Matematik I')
    expect(sheet.textContent).toContain('Ayrıntı e3')
    expect(sheet.querySelector('a[href="/calendar/exams/e3"]')!.textContent).toBe('Düzenle')
  })
})
