import { act, useEffect, useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderToString } from 'react-dom/server'
import { MonthGrid, type MonthGridEvent, type MonthGridProps } from '@/components/design-system/month-grid'
import { RosterGrid } from '@/components/design-system/roster-grid'
import { click, flush, press, render, type Rendered } from '@/test/render'

// Canvas AyIzgara demo data (docs/design/tuval/AyIzgara.dc.html): today 1 December 2026, the selected day 11 December.
const events: MonthGridEvent[] = [
  { id: 'e1', date: '2026-11-27', time: '13:30', label: 'GMI 105', title: 'GMI 105 Teknik Resim', place: 'Tuzla Kampüsü A-101' },
  { id: 'e2', date: '2026-12-08', time: '09:30', label: 'GMI 211', title: 'GMI 211 Termodinamik I', place: 'Tuzla Kampüsü A-101', missing: 1 },
  { id: 'e3', date: '2026-12-11', time: '09:30', label: 'MAT 103', title: 'MAT 103 Matematik I', place: 'Tuzla Kampüsü A-201', missing: 1 },
  { id: 'e4', date: '2026-12-11', time: '17:30', label: 'GEM 312E', title: 'GEM 312E Gemi Makineleri II', place: 'Tuzla Kampüsü B-204' },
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

  // DESIGN.md "Shapes": grid cells have no corner; today is its accent outline alone.
  it('draws today as a square cell with the accent outline', async () => {
    view = await render(<MonthGrid {...props()} />)
    const today = desktopCell('2026-12-01').className.split(' ')
    expect(today).toContain('outline-dept')
    expect(today.filter((name) => name.startsWith('rounded'))).toEqual([])
  })

  it('marks the selected day with the shared header badge in month and week views without coloring the cell (ADR-0043 madde 1)', async () => {
    // Month view: selected != today
    view = await render(<MonthGrid {...props({ selectedDay: '2026-12-11', today: '2026-12-01', view: 'month' })} />)
    const selectedCell = desktopCell('2026-12-11')
    const selectedBtn = selectedCell.querySelector<HTMLButtonElement>('button[data-day="2026-12-11"]')!
    const selectedNum = selectedBtn.querySelector('[data-numeric="true"]')!
    expect(selectedCell.className).not.toContain('bg-surface-selected')
    expect(selectedBtn.getAttribute('aria-pressed')).toBe('true')
    expect(selectedBtn.getAttribute('aria-label')).toBe('11 Aralık Cuma, 2 sınav')
    expect(selectedNum.getAttribute('data-selected-badge')).toBe('true')
    expect(selectedNum.className).toContain('selected-day-badge')

    const todayBtn = desktopCell('2026-12-01').querySelector<HTMLButtonElement>('button[data-day="2026-12-01"]')!
    const todayNum = todayBtn.querySelector('[data-numeric="true"]')!
    expect(todayBtn.getAttribute('aria-pressed')).toBe('false')
    expect(todayNum.getAttribute('data-selected-badge')).toBeNull()
    expect(todayBtn.className).toContain('text-dept-ink')
    expect(todayBtn.className).toContain('font-semibold')

    // Month view: selected == today (outline + badge together)
    await view.unmount()
    view = await render(<MonthGrid {...props({ selectedDay: '2026-12-01', today: '2026-12-01', view: 'month' })} />)
    const todaySelectedCell = desktopCell('2026-12-01')
    const todaySelectedBtn = todaySelectedCell.querySelector<HTMLButtonElement>('button[data-day="2026-12-01"]')!
    const todaySelectedNum = todaySelectedBtn.querySelector('[data-numeric="true"]')!
    expect(todaySelectedCell.className).toContain('outline-dept')
    expect(todaySelectedCell.className).not.toContain('bg-surface-selected')
    expect(todaySelectedBtn.getAttribute('aria-pressed')).toBe('true')
    expect(todaySelectedBtn.className).not.toContain('text-dept-ink')
    expect(todaySelectedNum.getAttribute('data-selected-badge')).toBe('true')
    expect(todaySelectedNum.className).toContain('selected-day-badge')

    // Week view: selected != today
    await view.unmount()
    view = await render(<MonthGrid {...props({ selectedDay: '2026-12-11', today: '2026-12-08', view: 'week' })} />)
    const weekSelectedHeader = desktop().querySelector('[data-week-header="2026-12-11"]')!
    const weekSelectedNum = weekSelectedHeader.querySelector('[data-numeric="true"]')!
    const weekTodayHeader = desktop().querySelector('[data-week-header="2026-12-08"]')!
    const weekTodayNum = weekTodayHeader.querySelector('[data-numeric="true"]')!
    expect(weekSelectedHeader).not.toBeNull()
    expect(weekSelectedHeader.getAttribute('data-selected')).toBe('true')
    expect(weekSelectedHeader.hasAttribute('data-day')).toBe(false)
    expect(weekSelectedHeader.hasAttribute('aria-pressed')).toBe(false)
    expect(weekSelectedHeader.className).not.toContain('bg-surface-selected')
    expect(weekSelectedNum.getAttribute('data-selected-badge')).toBe('true')
    expect(weekSelectedNum.className).toContain('selected-day-badge')
    expect(weekTodayHeader.getAttribute('data-today')).toBe('true')
    expect(weekTodayNum.getAttribute('data-selected-badge')).toBeNull()
    expect(weekTodayNum.className).toContain('text-dept-ink')
    expect(weekTodayNum.className).toContain('font-semibold')

    // Week view: selected == weekend keeps weekend background, no surface-selected
    await view.unmount()
    view = await render(<MonthGrid {...props({ selectedDay: '2026-12-12', today: '2026-12-08', view: 'week' })} />)
    const weekSatHeader = desktop().querySelector('[data-week-header="2026-12-12"]')!
    expect(weekSatHeader.className).toContain('bg-calendar-weekend')
    expect(weekSatHeader.className).not.toContain('bg-surface-selected')
    expect(weekSatHeader.querySelector('[data-numeric="true"]')?.getAttribute('data-selected-badge')).toBe('true')

    // Week view: selected == today combines today marker and badge
    await view.unmount()
    view = await render(<MonthGrid {...props({ selectedDay: '2026-12-08', today: '2026-12-08', view: 'week' })} />)
    const weekSelectedToday = desktop().querySelector('[data-week-header="2026-12-08"]')!
    const weekSelectedTodayNum = weekSelectedToday.querySelector('[data-numeric="true"]')!
    expect(weekSelectedToday.getAttribute('data-today')).toBe('true')
    expect(weekSelectedToday.getAttribute('data-selected')).toBe('true')
    expect(weekSelectedTodayNum.getAttribute('data-selected-badge')).toBe('true')
    expect(weekSelectedTodayNum.className).toContain('selected-day-badge')
    expect(weekSelectedTodayNum.className).not.toContain('text-dept-ink')
  })

  it("shows at most three blocks and '+N daha'", async () => {
    view = await render(<MonthGrid {...props({ events: [...events, ...busyDay] })} />)
    const cell = desktopCell('2026-12-18')
    expect(cell.querySelectorAll('[data-part="event-block"]')).toHaveLength(3)
    expect(cell.textContent).toContain('+2 daha')
    expect(cell.textContent).not.toContain('tane daha')
    // A day with two exams shows both and no "more" line.
    const eleven = desktopCell('2026-12-11')
    expect(eleven.querySelectorAll('[data-part="event-block"]')).toHaveLength(2)
    expect(eleven.textContent).not.toContain('daha')
  })

  it('colours event blocks by work kind with no tone:own and no one-sided left border', async () => {
    const typed: MonthGridEvent[] = [
      { id: 'k-exam', date: '2026-12-08', time: '09:30', label: 'GMI 211', kind: 'exam' },
      { id: 'k-task', date: '2026-12-09', time: '', allDay: true, label: 'MÜDEK raporu', kind: 'task' },
      { id: 'k-lesson', date: '2026-12-10', time: '10:00', label: 'GMI 105 lab', kind: 'lesson' },
      { id: 'k-absence', date: '2026-12-11', time: '', allDay: true, label: 'Yurtdışı', kind: 'absence' },
    ]
    view = await render(<MonthGrid {...props({ events: typed })} />)
    const exam = desktopCell('2026-12-08').querySelector('[data-part="event-block"]')!
    const taskEl = desktopCell('2026-12-09').querySelector('[data-part="event-block"]')!
    const lesson = desktopCell('2026-12-10').querySelector('[data-part="event-block"]')!
    const absence = desktopCell('2026-12-11').querySelector('[data-part="event-block"]')!

    expect(exam.className).toContain('bg-kind-exam-bg')
    expect(exam.className).toContain('text-kind-exam-ink')
    expect(taskEl.className).toContain('bg-kind-task-bg')
    expect(taskEl.className).toContain('text-kind-task-ink')
    expect(lesson.className).toContain('bg-kind-lesson-bg')
    expect(lesson.className).toContain('text-kind-lesson-ink')
    expect(absence.className).toContain('bg-kind-absence-hatch')
    expect(absence.className).toContain('text-kind-absence-ink')

    for (const block of [exam, taskEl, lesson, absence]) {
      expect(block.hasAttribute('data-tone')).toBe(false)
      expect(block.className).not.toContain('bg-dept-soft')
      expect(block.className).not.toMatch(/\bborder-l(?:-\d)?\b/)
    }
  })

  it('shows a lucide status icon before the name and states status in aria-label', async () => {
    const withStatuses: MonthGridEvent[] = [
      { id: 's-ok', date: '2026-12-08', time: '09:00', label: 'MAT 103', kind: 'exam', status: 'accepted' },
      { id: 's-wait', date: '2026-12-08', time: '11:00', label: 'FIZ 101', kind: 'exam', status: 'pending' },
      { id: 's-no', date: '2026-12-08', time: '14:00', label: 'GMI 211', kind: 'exam', status: 'rejected' },
    ]
    view = await render(<MonthGrid {...props({ events: withStatuses })} />)
    const blocks = [...desktopCell('2026-12-08').querySelectorAll('[data-part="event-block"]')]
    expect(blocks).toHaveLength(3)

    const [ok, wait, no] = blocks
    expect(ok.querySelector('[data-status-icon="accepted"] svg')).not.toBeNull()
    expect(ok.querySelector('[data-status-icon="accepted"]')?.className).toContain('text-status-approved-ink')
    expect(ok.getAttribute('aria-label')).toContain('kabul etti')

    expect(wait.querySelector('[data-status-icon="pending"] svg')).not.toBeNull()
    expect(wait.querySelector('[data-status-icon="pending"]')?.className).toContain('text-status-pending-ink')
    expect(wait.getAttribute('aria-label')).toContain('yanıt bekliyor')

    expect(no.querySelector('[data-status-icon="rejected"] svg')).not.toBeNull()
    expect(no.querySelector('[data-status-icon="rejected"]')?.className).toContain('text-status-rejected-ink')
    expect(no.getAttribute('aria-label')).toContain('reddetti')
  })

  it('says a reported task waits for approval, not for an answer', async () => {
    const reported: MonthGridEvent[] = [
      { id: 't-own', date: '2026-12-08', time: '', allDay: true, label: 'Sınav gözetmenliği', kind: 'task', status: 'awaiting-approval' },
    ]
    view = await render(<MonthGrid {...props({ events: reported })} />)
    const [block] = desktopCell('2026-12-08').querySelectorAll('[data-part="event-block"]')
    expect(block.getAttribute('aria-label')).toContain('onay bekliyor')
    expect(block.getAttribute('aria-label')).not.toContain('yanıt bekliyor')
    expect(block.querySelector('[data-status-icon="awaiting-approval"] svg')).not.toBeNull()
  })

  it("shows '1 eksik' only when the data says so", async () => {
    view = await render(<MonthGrid {...props()} />)
    const [maths, ship] = desktopCell('2026-12-11').querySelectorAll('[data-part="event-block"]')
    expect(maths.querySelector('[data-slot="missing"]')?.textContent).toBe('1 eksik')
    expect(maths.getAttribute('aria-label')).toBe('09:30 MAT 103 Matematik I, 1 eksik')
    expect(ship.querySelector('[data-slot="missing"]')).toBeNull()
    // A user's data has no missing count, so nothing about supervisors is drawn (DESIGN.md: never to an Ar.Gör.).
    await view.unmount()
    view = await render(<MonthGrid {...props({ events: events.map(({ missing: _missing, ...event }) => event) })} />)
    expect(view.container.querySelector('[data-slot="missing"]')).toBeNull()
    expect(view.container.textContent).not.toContain('eksik')
    // The phone list under the selected day says it in words.
    await view.unmount()
    view = await render(<MonthGrid {...props()} />)
    expect(phone().querySelector('section')?.textContent).toContain('Tuzla Kampüsü A-201, 1 eksik')
  })

  it('lists the selected day and tomorrow under the phone 7-day strip', async () => {
    const tomorrowExam: MonthGridEvent = { id: 'e-tom', date: '2026-12-12', time: '10:00', label: 'GMI 301', title: 'GMI 301 Kazanlar', place: 'B-101' }
    view = await render(<MonthGrid {...props({ events: [...events, tomorrowExam] })} />)
    const strip = phone().querySelector('[data-part="day-strip"]')!
    expect(strip).not.toBeNull()
    expect(strip.querySelectorAll('[data-day]')).toHaveLength(7)
    expect(phone().querySelector('[aria-label="Önceki hafta"]')).not.toBeNull()
    expect(phone().querySelector('[aria-label="Sonraki hafta"]')).not.toBeNull()
    expect([...phone().querySelectorAll('button')].find((b) => b.textContent === 'Bugün')).toBeDefined()

    const sections = [...phone().querySelectorAll('section')]
    expect(sections).toHaveLength(2)
    expect(sections[0].querySelector('h3')?.textContent).toBe('11 Aralık Cuma')
    expect([...sections[0].querySelectorAll('[data-part="event-block"]')].map((e) => e.getAttribute('title'))).toEqual([
      '09:30 MAT 103 Matematik I, 1 eksik',
      '17:30 GEM 312E Gemi Makineleri II',
    ])
    expect(sections[1].querySelector('h3')?.textContent).toBe('12 Aralık Cumartesi')
    expect([...sections[1].querySelectorAll('[data-part="event-block"]')].map((e) => e.getAttribute('title'))).toEqual([
      '10:00 GMI 301 Kazanlar',
    ])

    await view.unmount()
    view = await render(<MonthGrid {...props({ selectedDay: '2026-12-02' })} />)
    const emptySections = [...phone().querySelectorAll('section')]
    expect(emptySections).toHaveLength(2)
    expect(emptySections[0].querySelector('h3')?.textContent).toBe('2 Aralık Çarşamba')
    expect(emptySections[0].textContent).toContain('Bu gün iş yok')
    expect(emptySections[1].querySelector('h3')?.textContent).toBe('3 Aralık Perşembe')
    expect(emptySections[1].textContent).toContain('Bu gün iş yok')
  })

  it('moves day focus with arrow keys on the desktop month grid and phone day strip', async () => {
    const onSelectDay = vi.fn()
    view = await render(<MonthGrid {...props({ onSelectDay })} />)
    const grid = desktop().querySelector('[role="grid"]')!
    const day = (d: string) => grid.querySelector<HTMLElement>(`[data-day="${d}"]`)!
    // One tab stop: the selected day.
    expect([...grid.querySelectorAll('[tabindex="0"]')].map((el) => el.getAttribute('data-day'))).toEqual(['2026-12-11'])
    const keyPress = async (key: string) => {
      const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
      await act(async () => { document.activeElement!.dispatchEvent(event) })
      return event
    }
    day('2026-12-11').focus()
    await keyPress('ArrowRight')
    expect(document.activeElement?.getAttribute('data-day')).toBe('2026-12-12')
    await keyPress('ArrowDown')
    expect(document.activeElement?.getAttribute('data-day')).toBe('2026-12-19')
    await keyPress('ArrowLeft')
    await keyPress('ArrowUp')
    expect(document.activeElement?.getAttribute('data-day')).toBe('2026-12-11')
    await keyPress('Home')
    expect(document.activeElement?.getAttribute('data-day')).toBe('2026-12-07')
    await keyPress('End')
    expect(document.activeElement?.getAttribute('data-day')).toBe('2026-12-13')
    expect([...grid.querySelectorAll('[tabindex="0"]')].map((el) => el.getAttribute('data-day'))).toEqual(['2026-12-13'])
    // Past the month's edge there is no day: the key is left to the browser (it scrolls).
    day('2026-12-01').focus()
    expect((await keyPress('ArrowUp')).defaultPrevented).toBe(false)
    expect(document.activeElement?.getAttribute('data-day')).toBe('2026-12-01')
    // Moving focus does not select; a press does.
    expect(onSelectDay).not.toHaveBeenCalled()
    await click(day('2026-12-08'))
    expect(onSelectDay).toHaveBeenCalledWith('2026-12-08')
  })

  it('uses tabular numbers only for day numbers and times', async () => {
    for (const v of ['month', 'week', 'day'] as const) {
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
    expect(desktop().querySelector('h2')?.textContent).toBe('14\u201320 Aralık 2026')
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

  it('renders weekend columns narrow and muted in week view, expanding when a weekend day has events', async () => {
    view = await render(<MonthGrid {...props({ view: 'week', selectedDay: '2026-12-11' })} />)
    const sat = desktop().querySelector<HTMLElement>('[data-week-day="2026-12-12"]')!
    const sun = desktop().querySelector<HTMLElement>('[data-week-day="2026-12-13"]')!
    const fri = desktop().querySelector<HTMLElement>('[data-week-day="2026-12-11"]')!
    expect(sat.getAttribute('data-weekend')).toBe('true')
    expect(sun.getAttribute('data-weekend')).toBe('true')
    expect(fri.hasAttribute('data-weekend')).toBe(false)
    expect(sat.className).toContain('bg-calendar-weekend')
    expect(sat.parentElement!.style.gridTemplateColumns).toContain('0.55fr')

    await view.unmount()
    const satEvent: MonthGridEvent = { id: 'sat-1', date: '2026-12-12', time: '10:00', endTime: '12:00', label: 'GMI 211', title: 'GMI 211 Cumartesi' }
    view = await render(<MonthGrid {...props({ view: 'week', selectedDay: '2026-12-11', events: [...events, satEvent] })} />)
    const busySat = desktop().querySelector<HTMLElement>('[data-week-day="2026-12-12"]')!
    expect(busySat.getAttribute('data-weekend-busy')).toBe('true')
    expect(busySat.querySelector('[data-part="event-block"]')?.textContent).toContain('GMI 211')
  })

  it('shows single-day hourly grid with all-day row and Bu hafta önümde list in day view', async () => {
    const onSelectDay = vi.fn()
    const onMonthChange = vi.fn()
    const allDayTask: MonthGridEvent = { id: 't-day', date: '2026-12-08', time: '', allDay: true, kind: 'task', label: 'Tutanak hazırla', title: 'Tutanak hazırla' }
    view = await render(<MonthGrid {...props({ view: 'day', selectedDay: '2026-12-08', events: [...events, allDayTask], onSelectDay, onMonthChange })} />)

    expect(desktop().querySelector('h2')?.textContent).toBe('8 Aralık Salı')
    expect(desktop().querySelector('[aria-label="Önceki gün"]')).not.toBeNull()
    expect(desktop().querySelector('[aria-label="Sonraki gün"]')).not.toBeNull()
    expect(desktop().querySelector('[data-all-day="2026-12-08"]')?.textContent).toContain('Tutanak hazırla')
    expect(desktop().querySelector('[data-day-column="2026-12-08"]')?.textContent).toContain('GMI 211')

    const ahead = desktop().querySelector('[aria-label="Bu hafta önümde"]')!
    expect(ahead).not.toBeNull()
    expect(ahead.textContent).toContain('Bu hafta önümde')
    expect(ahead.textContent).toContain('GMI 211 Termodinamik I')
    expect(ahead.textContent).toContain('MAT 103 Matematik I')

    await click(desktop().querySelector('[aria-label="Sonraki gün"]')!)
    expect(onSelectDay).toHaveBeenCalledWith('2026-12-09')

    await view.unmount()
    view = await render(<MonthGrid {...props({ view: 'day', selectedDay: '2026-12-02', events: [] })} />)
    expect(desktop().textContent).toContain('Bu gün iş yok')
  })

  it('calls onEmptySlotClick with day and hour when clicking an empty hour in week and day views', async () => {
    const onEmptySlotClick = vi.fn()
    view = await render(<MonthGrid {...props({ view: 'week', selectedDay: '2026-12-08', onEmptySlotClick })} />)
    const slot = desktop().querySelector<HTMLButtonElement>('[data-empty-slot="2026-12-09T10:00"]')!
    expect(slot).not.toBeNull()
    await click(slot)
    expect(onEmptySlotClick).toHaveBeenCalledWith('2026-12-09', 10)

    onEmptySlotClick.mockClear()
    await view.unmount()
    view = await render(<MonthGrid {...props({ view: 'day', selectedDay: '2026-12-08', onEmptySlotClick })} />)
    const daySlot = desktop().querySelector<HTMLButtonElement>('[data-empty-slot="2026-12-08T14:00"]')!
    expect(daySlot).not.toBeNull()
    await click(daySlot)
    expect(onEmptySlotClick).toHaveBeenCalledWith('2026-12-08', 14)
  })

  it('opens an event through its link', async () => {
    const onOpenEvent = vi.fn()
    view = await render(<MonthGrid {...props({ eventHref: (e) => `/calendar/exams/${e.id}`, onOpenEvent })} />)
    const block = desktopCell('2026-12-08').querySelector('[data-part="event-block"]')!
    expect(block.getAttribute('href')).toBe('/calendar/exams/e2')
  })

  it('draws the view switch in the slot a screen gives it, away from the month row', async () => {
    const slot = document.createElement('div')
    document.body.append(slot)
    view = await render(<MonthGrid {...props({ viewSlot: slot })} />)
    expect(slot.querySelector('[aria-label="Görünüm"]')).not.toBeNull()
    // E5 spec metin tablosu: Gün, Hafta, Ay.
    expect([...slot.querySelectorAll('[aria-label="Görünüm"] button')].map((b) => b.textContent)).toEqual(['Gün', 'Hafta', 'Ay'])
    expect(desktop().querySelector('[aria-label="Görünüm"]')).toBeNull()
    expect(desktop().querySelector('h2')).not.toBeNull()
    slot.remove()
  })

  // Spec 2026-12-03: tasks are all-day events at the top of their day, and an event opens a card in place.
  const task: MonthGridEvent = { id: 't1', date: '2026-12-11', time: '', allDay: true, kind: 'task', label: 'MÜDEK raporu', title: 'MÜDEK raporu' }
  const card = (event: MonthGridEvent) => ({ body: <p>Ayrıntı {event.id}</p>, action: { label: 'Aç', href: `/calendar/exams/${event.id}` } })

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

  // Spec 2026-12-03 §4.1 and §11: the card is ui-sdk's Popover on a desktop layout, its Drawer on the phone layout.
  // Tests look at what is on the page and at the real focus, not at library state attributes.
  const settle = async () => { await flush(); await flush() }
  const cardEl = () => document.querySelector<HTMLElement>('[data-part="event-card"]')
  const sheetEl = () => document.querySelector<HTMLElement>('[data-sheet]')
  const blockOf = (day: string, index = 0) => desktopCell(day).querySelectorAll<HTMLElement>('[data-part="event-block"]')[index]
  const nameOf = (dialog: HTMLElement) => document.getElementById(dialog.getAttribute('aria-labelledby') ?? '')?.textContent
  const escape = async () => { await act(async () => { document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })) }) }
  const inCard = (name: string) => [...cardEl()!.querySelectorAll<HTMLElement>('button, a')].find((el) => (el.getAttribute('aria-label') ?? el.textContent) === name)!
  // A grid whose props the test changes after it opened a card, as fresh data or a click would.
  const change: { current: (over: Partial<MonthGridProps>) => void } = { current: () => undefined }
  function Harness({ start }: { start: Partial<MonthGridProps> }) {
    const [over, setOver] = useState<Partial<MonthGridProps>>({})
    useEffect(() => { change.current = setOver }, [setOver])
    return <MonthGrid {...props({ ...start, ...over })} />
  }
  // jsdom sees both layouts; this hides one as its lg: class would on screen.
  const showOnly = (layout: 'desktop' | 'phone') => {
    const original = Element.prototype.checkVisibility
    Element.prototype.checkVisibility = function (this: Element) { return !this.closest(`[data-layout="${layout === 'desktop' ? 'phone' : 'desktop'}"]`) }
    return () => { Element.prototype.checkVisibility = original }
  }
  // Where the app puts focus when it opens a record (the Peek's heading), outside the grid.
  const withPeek = () => {
    const heading = document.createElement('h2')
    heading.tabIndex = -1
    document.body.append(heading)
    return heading
  }

  describe('desktop card', () => {
    it('opens beside the event as a dialog named by its title, with its action and Kapat', async () => {
      view = await render(<MonthGrid {...props({ eventCard: card })} />)
      const block = blockOf('2026-12-08')
      expect(block.tagName).toBe('BUTTON')
      await click(block)
      const opened = cardEl()!
      expect(opened.getAttribute('role')).toBe('dialog')
      expect(opened.getAttribute('aria-label')).toBeNull()
      expect(nameOf(opened)).toBe('GMI 211 Termodinamik I')
      expect(opened.textContent).toContain('Ayrıntı e2')
      expect(inCard('Aç').getAttribute('href')).toBe('/calendar/exams/e2')
      expect(inCard('Kapat')).toBeDefined()
      expect(opened.className).toContain('surface-float')
      // Its width is the preview card's token (DESIGN.md "Önizleme kartı"), never a number in the part.
      expect(opened.className.split(' ')).toContain('w-(--preview-w)')
    })

    it('has no open or close motion on a desktop pointer, and keeps it elsewhere', async () => {
      vi.stubGlobal('matchMedia', (query: string) => ({ matches: query.includes('pointer: fine'), media: query, addEventListener: () => {}, removeEventListener: () => {} }))
      view = await render(<MonthGrid {...props({ eventCard: card })} />)
      await click(blockOf('2026-12-08'))
      expect(cardEl()!.hasAttribute('data-instant')).toBe(true)
      await escape()
      await settle()
      vi.unstubAllGlobals()
      await click(blockOf('2026-12-08'))
      expect(cardEl()!.hasAttribute('data-instant')).toBe(false)
    })

    it('leads on with a text button "Aç", not an icon', async () => {
      view = await render(<MonthGrid {...props({ eventCard: card })} />)
      await click(blockOf('2026-12-08'))
      const action = inCard('Aç')
      expect(action.textContent).toBe('Aç')
      expect(action.querySelector('svg')).toBeNull()
    })

    it('marks the open event with surface-selected and focus ring, in every view', async () => {
      view = await render(<MonthGrid {...props({ eventCard: card, openEventId: 'e2' })} />)
      expect(blockOf('2026-12-08').getAttribute('data-open')).toBe('true')
      expect(blockOf('2026-12-08').className).toContain('bg-surface-selected')
      expect(blockOf('2026-12-08').className).toContain('ring-2')
      expect(blockOf('2026-12-08').className).toContain('ring-ring')
      expect(blockOf('2026-12-08').className).not.toContain('bg-dept')
      expect(blockOf('2026-12-11').hasAttribute('data-open')).toBe(false)
      expect(blockOf('2026-12-11').className).not.toContain('bg-surface-selected')
    })

    it('puts focus on its first control when it opens', async () => {
      view = await render(<MonthGrid {...props({ eventCard: card })} />)
      await press(blockOf('2026-12-08'))
      await settle()
      expect(document.activeElement).toBe(inCard('Aç'))
    })

    it('closes with Escape and gives focus back to the event', async () => {
      view = await render(<MonthGrid {...props({ eventCard: card })} />)
      const block = blockOf('2026-12-08')
      await press(block)
      expect(cardEl()).not.toBeNull()
      await escape()
      await settle()
      expect(cardEl()).toBeNull()
      expect(document.activeElement).toBe(block)
    })

    it('closes with Kapat and gives focus back to the event', async () => {
      view = await render(<MonthGrid {...props({ eventCard: card })} />)
      const block = blockOf('2026-12-08')
      await press(block)
      await click(inCard('Kapat'))
      await settle()
      expect(cardEl()).toBeNull()
      expect(document.activeElement).toBe(block)
    })

    it('leaves through the action at once and does not pull focus back to the event', async () => {
      view = await render(<MonthGrid {...props({ eventCard: card })} />)
      const block = blockOf('2026-12-08')
      await press(block)
      const action = inCard('Aç')
      const peek = withPeek()
      action.addEventListener('click', (event) => { event.preventDefault(); peek.focus() })
      action.focus()
      // jsdom runs no exit animation, so the instant exit itself is checked in the browser (spec §8).
      await click(action)
      await settle()
      expect(cardEl()).toBeNull()
      expect(document.activeElement).toBe(peek)
      expect(block.isConnected).toBe(true)
      peek.remove()
    })

    it('leaves at once through a link in the body too, but not on a modified click', async () => {
      const withLink = (event: MonthGridEvent) => ({ body: <a href={`/people/${event.id}`}>Emre Aydın</a>, action: card(event).action })
      view = await render(<MonthGrid {...props({ eventCard: withLink })} />)
      const block = blockOf('2026-12-08')
      await press(block)
      const link = cardEl()!.querySelector<HTMLAnchorElement>('a[href^="/people/"]')!
      const peek = withPeek()
      link.addEventListener('click', (event) => { event.preventDefault(); if (!event.ctrlKey) peek.focus() })
      await act(async () => { link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey: true })) })
      await settle()
      expect(cardEl()).not.toBeNull()
      link.focus()
      await click(link)
      await settle()
      expect(cardEl()).toBeNull()
      expect(document.activeElement).toBe(peek)
      expect(block.isConnected).toBe(true)
      peek.remove()
    })

    it('moves the card to another event in one press, with one card at a time', async () => {
      view = await render(<MonthGrid {...props({ eventCard: card })} />)
      await press(blockOf('2026-12-08'))
      expect(cardEl()!.textContent).toContain('Ayrıntı e2')
      await press(blockOf('2026-12-11', 1))
      expect(document.querySelectorAll('[data-part="event-card"]')).toHaveLength(1)
      expect(cardEl()!.textContent).toContain('Ayrıntı e4')
      await settle()
      expect(document.querySelectorAll('[data-part="event-card"]')).toHaveLength(1)
      expect(cardEl()!.textContent).toContain('Ayrıntı e4')
    })

    it('closes when the viewport crosses 1024px, the date or view changes, or its event leaves', async () => {
      const listeners = new Set<() => void>()
      vi.stubGlobal('matchMedia', (query: string) => ({
        matches: false, media: query, onchange: null, addListener: () => {}, removeListener: () => {}, dispatchEvent: () => false,
        addEventListener: (_: string, fn: () => void) => listeners.add(fn), removeEventListener: (_: string, fn: () => void) => listeners.delete(fn),
      }))
      try {
        view = await render(<MonthGrid {...props({ eventCard: card })} />)
        await press(blockOf('2026-12-08'))
        expect(cardEl()).not.toBeNull()
        await act(async () => { for (const fn of listeners) fn() })
        await settle()
        expect(cardEl()).toBeNull()

        for (const next of [{ selectedDay: '2026-12-02' }, { view: 'week' as const }, { events: events.filter((e) => e.id !== 'e2') }]) {
          await view.unmount()
          view = await render(<Harness start={{ eventCard: card }} />)
          await press(blockOf('2026-12-08'))
          expect(cardEl(), JSON.stringify(Object.keys(next))).not.toBeNull()
          await act(async () => { change.current(next) })
          await settle()
          expect(cardEl(), JSON.stringify(Object.keys(next))).toBeNull()
        }
      } finally {
        vi.unstubAllGlobals()
      }
    })

    it('closes for good, and gives focus to its day, when fresh data pushes its event out of the cell', async () => {
      const restore = showOnly('desktop')
      try {
        view = await render(<Harness start={{ eventCard: card, events: [...events, ...busyDay] }} />)
        await press(blockOf('2026-12-18', 2))
        await settle()
        expect(cardEl()!.textContent).toContain('Ayrıntı b2')
        const early: MonthGridEvent = { id: 'b-early', date: '2026-12-18', time: '08:00', label: 'FIZ 099', title: 'FIZ 099 Fizik' }
        await act(async () => { change.current({ events: [...events, early, ...busyDay] }) })
        await settle()
        expect(cardEl()).toBeNull()
        expect(document.activeElement).toBe(desktopCell('2026-12-18').querySelector('[data-day]'))
        // Back among the three blocks, its card stays closed.
        await act(async () => { change.current({ events: [...events, ...busyDay] }) })
        await settle()
        expect(cardEl()).toBeNull()
      } finally {
        restore()
      }
    })

    it('renders closed on the server', () => {
      const html = renderToString(<MonthGrid {...props({ eventCard: card })} />)
      expect(html).not.toContain('data-part="event-card"')
      expect(html).not.toContain('data-sheet')
    })

    it('keeps the plain showcase path (links, no card) working', async () => {
      view = await render(<MonthGrid {...props({ eventHref: (e) => `/calendar/exams/${e.id}` })} />)
      expect(blockOf('2026-12-08').getAttribute('href')).toBe('/calendar/exams/e2')
      await click(blockOf('2026-12-08'))
      expect(cardEl()).toBeNull()
    })
  })

  describe('phone direct record navigation (no EventSheet, E5-13)', () => {
    const phoneBlocks = () => [...phone().querySelectorAll<HTMLElement>('[data-part="event-block"]')]

    it('renders exam and task rows as direct links to their record with no bottom sheet', async () => {
      const onActionClick = vi.fn((e: React.MouseEvent) => e.preventDefault())
      const cardWithSpy = (event: MonthGridEvent) => ({
        body: <p>Ayrıntı {event.id}</p>,
        action: { label: 'Aç', href: `/calendar?acik=exam:${event.id}`, onClick: onActionClick },
      })
      view = await render(<MonthGrid {...props({ eventCard: cardWithSpy })} />)
      const [first] = phoneBlocks()
      expect(first.tagName).toBe('A')
      expect(first.getAttribute('href')).toBe('/calendar?acik=exam:e3')
      await click(first)
      expect(onActionClick).toHaveBeenCalledTimes(1)
      expect(sheetEl()).toBeNull()
      expect(cardEl()).toBeNull()
    })

    it('renders lesson rows without a record link and keeps an optional manager menu accessible', async () => {
      const lesson: MonthGridEvent = { id: 'lesson:w1:2026-12-11', date: '2026-12-11', time: '10:00', endTime: '12:00', kind: 'lesson', label: 'GMI 105', title: 'GMI 105 laboratuvar' }
      const onDeleteClick = vi.fn()
      const cardWithLesson = (event: MonthGridEvent) => (
        event.kind === 'lesson'
          ? { body: <p>Ders</p>, menu: <button type="button" onClick={onDeleteClick}>Dersi sil</button> }
          : card(event)
      )
      view = await render(<MonthGrid {...props({ events: [lesson], eventCard: cardWithLesson })} />)
      const [row] = phoneBlocks()
      expect(row.tagName).toBe('DIV')
      expect(row.getAttribute('href')).toBeNull()
      expect(sheetEl()).toBeNull()
      const menuBtn = [...phone().querySelectorAll('button')].find((b) => b.textContent === 'Dersi sil')!
      expect(menuBtn).toBeDefined()
      await click(menuBtn)
      expect(onDeleteClick).toHaveBeenCalledTimes(1)
    })

    it('steps weeks and jumps to today from the phone day strip controls', async () => {
      const onSelectDay = vi.fn()
      const onMonthChange = vi.fn()
      const onToday = vi.fn()
      view = await render(<MonthGrid {...props({ selectedDay: '2026-12-29', onSelectDay, onMonthChange, onToday })} />)
      await click(phone().querySelector('[aria-label="Sonraki hafta"]')!)
      expect(onMonthChange).toHaveBeenCalledWith({ year: 2027, month: 1 })
      expect(onSelectDay).toHaveBeenCalledWith('2027-01-05')
      await click([...phone().querySelectorAll('button')].find((b) => b.textContent === 'Bugün')!)
      expect(onToday).toHaveBeenCalledTimes(1)
    })

    it('keeps high-contrast inverse day number colour when the selected phone strip day is today', async () => {
      view = await render(<MonthGrid {...props({ selectedDay: '2026-12-08', today: '2026-12-08' })} />)
      const selectedTodayBtn = phone().querySelector<HTMLButtonElement>('[data-part="day-strip"] button[data-day="2026-12-08"]')!
      const selectedTodayNum = selectedTodayBtn.querySelector('[data-numeric="true"]')!
      expect(selectedTodayBtn.className).toContain('bg-ink')
      expect(selectedTodayNum.className).toContain('text-on-accent')
      expect(selectedTodayNum.className).toContain('font-semibold')
      expect(selectedTodayNum.className).not.toContain('text-dept-ink')

      await view.unmount()
      view = await render(<MonthGrid {...props({ selectedDay: '2026-12-09', today: '2026-12-08' })} />)
      const unselectedTodayBtn = phone().querySelector<HTMLButtonElement>('[data-part="day-strip"] button[data-day="2026-12-08"]')!
      const unselectedTodayNum = unselectedTodayBtn.querySelector('[data-numeric="true"]')!
      expect(unselectedTodayBtn.className).toContain('ring-dept')
      expect(unselectedTodayNum.className).toContain('text-dept-ink')
      expect(unselectedTodayNum.className).toContain('font-semibold')
      expect(unselectedTodayNum.className).not.toContain('text-on-accent')

      const selectedOtherNum = phone().querySelector('[data-part="day-strip"] button[data-day="2026-12-09"] [data-numeric="true"]')!
      expect(selectedOtherNum.className).toContain('text-on-accent')
      expect(selectedOtherNum.className).not.toContain('text-dept-ink')
    })

    it('preserves 7 touch targets (>= 44 px) and arrow/Home/End navigation in the phone day strip (regression)', async () => {
      view = await render(<MonthGrid {...props({ selectedDay: '2026-12-10', today: '2026-12-10' })} />)
      const strip = phone().querySelector('[data-part="day-strip"]')!
      const buttons = [...strip.querySelectorAll<HTMLButtonElement>('button[data-day]')]
      expect(buttons).toHaveLength(7)
      for (const btn of buttons) {
        expect(btn.className.split(/\s+/)).toEqual(expect.arrayContaining(['min-h-11', 'min-w-11']))
      }

      const keyPress = async (key: string) => {
        await act(async () => {
          document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }))
        })
      }

      buttons[3].focus()
      await keyPress('ArrowRight')
      expect(document.activeElement).toBe(buttons[4])
      await keyPress('ArrowLeft')
      expect(document.activeElement).toBe(buttons[3])
      await keyPress('End')
      expect(document.activeElement).toBe(buttons[6])
      await keyPress('Home')
      expect(document.activeElement).toBe(buttons[0])
    })
  })

  describe('period controls and periodSlot (ADR-0043 madde 2)', () => {
    it('renders desktop period group in order Bugün · prev · next · title with text-list-title tabular-nums and aria-live="polite"', async () => {
      view = await render(<MonthGrid {...props({ view: 'week', selectedDay: '2026-12-10' })} />)
      const group = desktop().querySelector('[data-part="calendar-period"]')!
      expect(group).not.toBeNull()
      const children = [...group.children]
      expect(children.map((el) => el.tagName)).toEqual(['BUTTON', 'BUTTON', 'BUTTON', 'H2'])
      expect(children[0].textContent).toBe('Bugün')
      expect(children[1].getAttribute('aria-label')).toBe('Önceki hafta')
      expect(children[2].getAttribute('aria-label')).toBe('Sonraki hafta')
      expect(children[3].getAttribute('aria-live')).toBe('polite')
      expect(children[3].className.split(/\s+/)).toEqual(expect.arrayContaining(['text-list-title', 'tabular-nums']))
      expect(children[3].className).not.toContain('text-figure')

      // Phone heading also drops text-figure in favour of text-list-title.
      const phoneHeading = phone().querySelector('h2')!
      expect(phoneHeading.className.split(/\s+/)).toContain('text-list-title')
      expect(phoneHeading.className).not.toContain('text-figure')
    })

    it('portals period controls into periodSlot and drops the extra desktop row when both slots are provided', async () => {
      const periodSlot = document.createElement('div')
      const viewSlot = document.createElement('div')
      document.body.append(periodSlot, viewSlot)
      view = await render(<MonthGrid {...props({ view: 'week', periodSlot, viewSlot })} />)

      expect(periodSlot.querySelector('[data-part="calendar-period"] h2')?.textContent).toBe('7\u201313 Aralık 2026')
      expect(viewSlot.querySelector('[aria-label="Görünüm"]')).not.toBeNull()
      expect(viewSlot.querySelector('[aria-label="Görünüm"]')!.className).toContain('inline-flex')
      expect(desktop().querySelector('[data-part="calendar-period"]')).toBeNull()
      expect(desktop().querySelector('[aria-label="Görünüm"]')).toBeNull()
      // Only the week grid remains inside desktop layout (no empty header wrapper above it).
      expect(desktop().children).toHaveLength(1)

      periodSlot.remove()
      viewSlot.remove()
    })

    it('keeps period controls above the grid when periodSlot is null (slot unavailable fallback)', async () => {
      const viewSlot = document.createElement('div')
      document.body.append(viewSlot)
      view = await render(<MonthGrid {...props({ view: 'week', periodSlot: null, viewSlot })} />)

      expect(desktop().querySelector('[data-part="calendar-period"] h2')?.textContent).toBe('7\u201313 Aralık 2026')
      expect(viewSlot.querySelector('[aria-label="Görünüm"]')).not.toBeNull()
      viewSlot.remove()
    })
  })

  describe('open grid without outer top/left borders (ADR-0043 madde 3)', () => {
    it('omits outer top/left borders in month view and aligns first column to left edge', async () => {
      view = await render(<MonthGrid {...props({ view: 'month', selectedDay: '2026-12-10' })} />)
      const grid = desktop().querySelector<HTMLElement>('[role="grid"]')!
      const gridClasses = grid.className.split(/\s+/)
      expect(gridClasses).not.toContain('border-t')
      expect(gridClasses).not.toContain('border-l')

      const colHeaders = [...grid.querySelectorAll<HTMLElement>('[role="columnheader"]')]
      expect(colHeaders[0].className.split(/\s+/)).toEqual(expect.arrayContaining(['pl-0', 'border-r', 'border-b']))
      expect(colHeaders[1].className.split(/\s+/)).toContain('pl-2')

      const firstRowCells = [...grid.querySelectorAll<HTMLElement>('[role="row"]:nth-of-type(2) [role="gridcell"]')]
      expect(firstRowCells[0].className.split(/\s+/)).toEqual(expect.arrayContaining(['pl-0', 'border-r', 'border-b']))
      expect(firstRowCells[1].className.split(/\s+/)).toContain('pl-2')
    })

    it('omits outer top/left borders in week and day views and aligns hour axis and Tüm gün to left edge', async () => {
      view = await render(<MonthGrid {...props({ view: 'week', selectedDay: '2026-12-10' })} />)
      const weekGrid = desktop().querySelector<HTMLElement>('[data-week-header]')!.parentElement!
      expect(weekGrid.className.split(/\s+/)).not.toContain('border-t')
      expect(weekGrid.className.split(/\s+/)).not.toContain('border-l')

      const weekAllDayLabel = [...weekGrid.querySelectorAll<HTMLElement>('span')].find((el) => el.textContent === 'Tüm gün')!
      expect(weekAllDayLabel.className.split(/\s+/)).toEqual(expect.arrayContaining(['pl-0', 'text-left', 'border-r', 'border-b']))
      const weekHour08 = [...weekGrid.querySelectorAll<HTMLElement>('[data-numeric="true"]')].find((el) => el.textContent === '08:00')!
      expect(weekHour08.className.split(/\s+/)).toContain('left-0')
      expect(weekHour08.className.split(/\s+/)).not.toContain('right-2')
      await view.unmount()

      view = await render(<MonthGrid {...props({ view: 'day', selectedDay: '2026-12-10' })} />)
      const dayGrid = desktop().querySelector<HTMLElement>('[data-day-column]')!.parentElement!
      expect(dayGrid.className.split(/\s+/)).not.toContain('border-t')
      expect(dayGrid.className.split(/\s+/)).not.toContain('border-l')

      const dayAllDayLabel = [...dayGrid.querySelectorAll<HTMLElement>('span')].find((el) => el.textContent === 'Tüm gün')!
      expect(dayAllDayLabel.className.split(/\s+/)).toEqual(expect.arrayContaining(['pl-0', 'text-left', 'border-r', 'border-b']))
      const dayHour08 = [...dayGrid.querySelectorAll<HTMLElement>('[data-numeric="true"]')].find((el) => el.textContent === '08:00')!
      expect(dayHour08.className.split(/\s+/)).toContain('left-0')
      expect(dayHour08.className.split(/\s+/)).not.toContain('right-2')
    })
  })

  describe('shared day header, weekend surface, Tüm gün, and 20:00 (ADR-0043 madde 7)', () => {
    it('shares exact day header label structure and classes with RosterGrid.ColumnHeader across normal, today, and selected days', async () => {
      view = await render(
        <div>
          <RosterGrid>
            <RosterGrid.Viewport label="Bölüm haftalık çizelgesi" range="week">
              <RosterGrid.Header corner="Görevlendirme sırası">
                <RosterGrid.ColumnHeader day="2026-12-07" weekday="Pzt" dayNumber={7} />
                <RosterGrid.ColumnHeader day="2026-12-08" weekday="Sal" dayNumber={8} isToday />
                <RosterGrid.ColumnHeader day="2026-12-10" weekday="Per" dayNumber={10} isSelected />
                <RosterGrid.ColumnHeader day="2026-12-12" weekday="Cmt" dayNumber={12} isWeekend />
              </RosterGrid.Header>
              <RosterGrid.Body>
                <RosterGrid.Row person={<RosterGrid.PersonCell name="Emre Aydın" pointsLabel="0 puan" lastTaskLabel="Görev yok" />}>
                  <RosterGrid.Cell />
                  <RosterGrid.Cell isToday />
                  <RosterGrid.Cell isSelected />
                  <RosterGrid.Cell isWeekend />
                </RosterGrid.Row>
              </RosterGrid.Body>
            </RosterGrid.Viewport>
          </RosterGrid>
          <MonthGrid {...props({ view: 'week', today: '2026-12-08', selectedDay: '2026-12-10' })} />
        </div>,
      )

      for (const day of ['2026-12-07', '2026-12-08', '2026-12-10', '2026-12-12']) {
        const rosterHeader = view.container.querySelector<HTMLElement>(`th[data-day="${day}"]`)!
        const monthHeader = desktop().querySelector<HTMLElement>(`[data-week-header="${day}"]`)!

        const rosterLabel = rosterHeader.querySelector<HTMLElement>('[data-slot="column-header-label"]')!
        const monthLabel = monthHeader.querySelector<HTMLElement>('[data-slot="column-header-label"]')!
        expect(monthLabel, `MonthGrid ${day} label slot`).not.toBeNull()
        expect(monthLabel.className).toBe(rosterLabel.className)

        const rosterWeekday = rosterLabel.querySelector<HTMLElement>('[data-slot="column-weekday"]')!
        const monthWeekday = monthLabel.querySelector<HTMLElement>('[data-slot="column-weekday"]')!
        expect(monthWeekday.className).toBe(rosterWeekday.className)
        expect(monthWeekday.textContent).toBe(rosterWeekday.textContent)

        const rosterNum = rosterLabel.querySelector<HTMLElement>('[data-slot="column-day-number"]')!
        const monthNum = monthLabel.querySelector<HTMLElement>('[data-slot="column-day-number"]')!
        expect(monthNum.className).toBe(rosterNum.className)
        expect(monthNum.textContent).toBe(rosterNum.textContent)
        expect(monthNum.getAttribute('data-selected-badge')).toBe(rosterNum.getAttribute('data-selected-badge'))
      }

      // Weekend surface class matches RosterGrid across week header, all-day cell, and timed column.
      const rosterSatHead = view.container.querySelector<HTMLElement>('th[data-day="2026-12-12"]')!
      const monthSatHead = desktop().querySelector<HTMLElement>('[data-week-header="2026-12-12"]')!
      const monthSatAllDay = desktop().querySelector<HTMLElement>('[data-all-day="2026-12-12"]')!
      const monthSatCol = desktop().querySelector<HTMLElement>('[data-week-day="2026-12-12"]')!
      expect(rosterSatHead.className).toContain('bg-calendar-weekend')
      expect(monthSatHead.className).toContain('bg-calendar-weekend')
      expect(monthSatAllDay.className).toContain('bg-calendar-weekend')
      expect(monthSatCol.className).toContain('bg-calendar-weekend')
    })

    it('keeps Tüm gün on a single line and anchors 20:00 inside the grid bottom edge in week and day views', async () => {
      for (const gridView of ['week', 'day'] as const) {
        view = await render(<MonthGrid {...props({ view: gridView, today: '2026-12-08', selectedDay: '2026-12-10' })} />)
        const allDayLabel = [...desktop().querySelectorAll<HTMLElement>('span')].find((el) => el.textContent === 'Tüm gün')!
        expect(allDayLabel.className.split(/\s+/)).toContain('whitespace-nowrap')

        const hour20 = [...desktop().querySelectorAll<HTMLElement>('[data-numeric="true"]')].find((el) => el.textContent === '20:00')!
        expect(hour20.style.top).toBe('')
        expect(Number.parseFloat(hour20.style.bottom)).toBeGreaterThanOrEqual(2)
        await view.unmount()
      }
    })
  })
})
