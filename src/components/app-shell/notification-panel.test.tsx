import { useState } from 'react'
import { act } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { NotificationPanel } from '@/components/app-shell/notification-panel'
import { click, flush, render, type Rendered } from '@/test/render'
import { getByRole, queryAllByRole } from '@/test/screen'
import type { NotificationItem } from '@/features/notifications/types'

let view: Rendered
afterEach(async () => { await view?.unmount() })

function Harness({ items = [], hrefFor = (item) => (item.relatedId ? `/tasks/${item.relatedId}` : null) }: {
  items?: NotificationItem[]
  hrefFor?: (item: NotificationItem) => string | null
}) {
  const [open, setOpen] = useState(false)
  return (
    <NotificationPanel
      trigger={<button type="button">Bildirimler (1)</button>}
      open={open}
      onOpenChange={setOpen}
      state={{ kind: 'ready', items }}
      hrefFor={hrefFor}
      onPress={() => undefined}
      unreadCount={0}
      onMarkAllRead={() => undefined}
      markingAll={false}
    />
  )
}

describe('NotificationPanel (T07)', () => {
  it('has a visible Kapat of at least 44 px in its title row that closes it and gives focus back to the bell', async () => {
    view = await render(<Harness />)
    const bell = getByRole('button', { name: 'Bildirimler (1)' })
    bell.focus()
    await click(bell)
    await flush()
    const panel = getByRole('dialog', { name: 'Bildirimler' })
    const header = panel.querySelector<HTMLElement>('[data-part="sheet-header"]')!
    expect(header.contains(getByRole('heading', { name: 'Bildirimler', within: panel }))).toBe(true)
    const close = getByRole('button', { name: 'Kapat', within: header })
    expect(close.className).toContain('min-h-11')

    await click(close)
    await flush()
    expect(queryAllByRole('dialog')).toHaveLength(0)
    expect(document.activeElement).toBe(bell)
  })

  it('draws no drag handle it cannot honour, and is a sheet that notices move above', async () => {
    view = await render(<Harness />)
    await click(getByRole('button', { name: 'Bildirimler (1)' }))
    await flush()
    const panel = getByRole('dialog', { name: 'Bildirimler' })
    expect(panel.querySelector('[aria-hidden="true"].rounded-tag')).toBeNull()
    expect(panel.hasAttribute('data-sheet')).toBe(true)
  })
})

describe('NotificationPanel on desktop (ADR-0016 madde 3, 6)', () => {
  const desktop = () => vi.stubGlobal('matchMedia', (query: string) => ({ matches: query === '(min-width: 1024px) and (pointer: fine)', media: query, addEventListener: () => {}, removeEventListener: () => {} }))
  afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers() })
  const note = (id: string, title: string, createdAt: string, relatedId: string | null = null, isRead = false): NotificationItem =>
    ({ id, title, message: `${id} mesajı`, type: 'info', isRead, relatedId, createdAt })

  it('opens beside the bell as one floating surface, not at fixed screen coordinates', async () => {
    desktop()
    view = await render(<Harness />)
    const bell = getByRole('button', { name: 'Bildirimler (1)' })
    bell.focus()
    await click(bell)
    await flush()
    const panel = getByRole('dialog', { name: 'Bildirimler' })
    expect(panel.getAttribute('data-side')).toBe('bottom')
    expect(panel.className).toContain('surface-float')
    expect(panel.className).not.toMatch(/(^|\s)(lg:)?(fixed|top-14|right-3)(\s|$)/)
    expect(panel.hasAttribute('data-sheet')).toBe(false)

    await act(async () => { panel.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })) })
    await flush()
    expect(queryAllByRole('dialog')).toHaveLength(0)
    expect(document.activeElement).toBe(bell)
  })

  it('groups into Bugün, Bu hafta and Daha önce, in sentence case, and hides old read ones', async () => {
    desktop()
    vi.useFakeTimers({ now: new Date('2026-12-03T12:00:00.000Z'), shouldAdvanceTime: true })
    view = await render(<Harness items={[
      note('a', 'Görev Kabul Edildi', '2026-12-03T09:00:00.000Z', 'task-1'),
      note('b', 'Yeni Görev Atandı', '2026-12-01T09:00:00.000Z'),
      note('c', 'GMİM Duyurusu', '2026-11-15T09:00:00.000Z', null, true),
      note('d', 'Eski Bildirim', '2026-07-10T09:00:00.000Z', null, true),
    ]} />)
    await click(getByRole('button', { name: 'Bildirimler (1)' }))
    await flush()
    const panel = getByRole('dialog', { name: 'Bildirimler' })
    const sections = [...panel.querySelectorAll('section')].map((s) => [s.querySelector('h3')?.textContent, [...s.querySelectorAll('[data-slot="title"]')].map((t) => t.textContent?.replace('Okunmamış, ', ''))])
    expect(sections).toEqual([
      ['Bugün', ['Görev kabul edildi']],
      ['Bu hafta', ['Yeni görev atandı']],
      ['Daha önce', ['GMİM duyurusu']],
    ])
    expect(panel.textContent).not.toContain('Eski')
  })

  it('shows the date with the title and keeps full messages for queues and rows without links', async () => {
    desktop()
    const createdAt = new Date().toISOString()
    const message = 'Bu açıklama, bildirimde yer alan ayrıntıların tamamını içerir. '.repeat(8).trimEnd()
    view = await render(<Harness items={[
      { ...note('record', 'Görev Onaylandı', createdAt, 'task-1'), message },
      { ...note('queue', 'Onay Bekleyen Görev', createdAt, 'unavailable', true), message },
      { ...note('none', 'Şifre Bildirimi', createdAt), message },
    ]} hrefFor={(item) => ({ record: '/tasks/task-1?department=DUIM', queue: '/management/approvals' })[item.id] ?? null} />)
    await click(getByRole('button', { name: 'Bildirimler (1)' }))
    await flush()

    const panel = getByRole('dialog', { name: 'Bildirimler' })
    const record = getByRole('link', { name: /Okunmamış, Görev onaylandı/, within: panel })
    const queue = getByRole('link', { name: /Onay bekleyen görev/, within: panel })
    const unlinked = getByRole('button', { name: /Okunmamış, Şifre bildirimi/, within: panel })
    const title = record.querySelector('[data-slot="title"]')!
    const date = record.querySelector('time')!
    expect(date.dateTime).toBe(createdAt)
    expect(date.parentElement).toBe(title.parentElement)
    expect(title.className).toContain('font-semibold')
    expect(queue.querySelector('[data-slot="title"]')?.className).not.toContain('font-semibold')
    for (const row of [record, queue, unlinked]) {
      const body = row.querySelector('[data-slot="detail"]')!
      expect(body.textContent).toBe(message)
      expect(body.classList.contains('line-clamp-2')).toBe(row === record)
    }
  })

  it('shows the task name and the original status when the link opens its approval record', async () => {
    desktop()
    const item = {
      ...note('pending', 'Onay Bekleyen Görev', new Date().toISOString(), 'task-1'),
      taskTitle: 'GMI 211 sınav hazırlığı',
    }
    view = await render(<Harness items={[item]} hrefFor={() => '/management/approvals?department=GMIM&kayit=task:task-1'} />)
    await click(getByRole('button', { name: 'Bildirimler (1)' }))
    await flush()

    const record = getByRole('link', { name: /Okunmamış, GMI 211 sınav hazırlığı/ })
    expect(record.querySelector('[data-slot="title"]')?.textContent).toBe('Okunmamış, GMI 211 sınav hazırlığı')
    expect(record.textContent).toContain('Onay bekleyen görev')
    expect(record.querySelector('[data-slot="detail"]')?.classList.contains('line-clamp-2')).toBe(true)
  })

  it('the read history can receive keyboard focus even when there are no links or actions', async () => {
    desktop()
    view = await render(<Harness items={[note('read', 'Hesap güncellendi', new Date().toISOString(), null, true)]} />)
    await click(getByRole('button', { name: 'Bildirimler (1)' }))
    await flush()

    const list = getByRole('region', { name: 'Bildirim listesi' })
    expect(list.tabIndex).toBe(0)
    list.focus()
    expect(document.activeElement).toBe(list)
  })

  it('shows the empty line when every notification is old and read', async () => {
    desktop()
    view = await render(<Harness items={[note('d', 'Eski Bildirim', '2020-07-10T09:00:00.000Z', null, true)]} />)
    await click(getByRole('button', { name: 'Bildirimler (1)' }))
    await flush()
    expect(getByRole('dialog', { name: 'Bildirimler' }).textContent).toContain('Yeni bildiriminiz yok.')
  })
})
