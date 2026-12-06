import { beforeEach, describe, expect, it, vi } from 'vitest'

const notified = vi.hoisted(() => vi.fn())
vi.mock('@/components/design-system/notice', () => ({ notify: notified, NoticeHost: () => null }))

import { AnnouncementRecord } from '@/features/announcements/components/announcement-record-page'
import { AnnouncementsScreen } from '@/features/announcements/components/announcements-screen'
import { RecordNavigationSession } from '@/components/entity/record-navigation-context'
import { alerts, buttons, byLabel, click, fill, findButton, findLink, headings, json, labelOf, mockApi, nav, pageText, press, renderArrived, renderScreen, sent, useScreenHistory } from '@/test/screen'
import { flush } from '@/test/render'

beforeEach(() => notified.mockClear())

const longUrl = `https://example.test/${'a'.repeat(120)}`
const announcements = [
  {
    id: 'ann-1', title: 'Final sınavları gözetmen müsaitliği', content: `Aralık finalleri için müsait olduğunuz saatleri yazın.\n${longUrl}`,
    createdAt: '2026-11-30T09:00:00.000Z', updatedAt: '2026-11-30T09:00:00.000Z', author: { id: 'admin-1', name: 'Zeynep Arslan', role: 'admin' },
    comments: [{ id: 'c-1', content: 'Salı günü müsaitim.', createdAt: '2026-11-30T10:00:00.000Z', author: { id: 'user-1', name: 'Can Öztürk', role: 'user' } }],
  },
  {
    id: 'ann-2', title: 'Bölüm kurulu toplantısı', content: 'Toplantı Perşembe günü yapılacak.',
    createdAt: '2026-11-28T09:00:00.000Z', updatedAt: '2026-11-28T09:00:00.000Z', author: { id: 'baskan-1', name: 'Bölüm Başkanı', role: 'baskan' }, comments: [],
  },
]
const unread = {
  notifications: [
    { id: 'n-a', title: 'Yeni Duyuru', message: 'x', type: 'info', isRead: false, relatedId: 'ann-1', createdAt: '2026-11-30T09:00:00.000Z' },
    { id: 'n-b', title: 'Yeni Duyuru', message: 'x', type: 'info', isRead: false, relatedId: 'ann-2', createdAt: '2026-11-28T09:00:00.000Z' },
    { id: 'n-c', title: 'Görev Onaylandı', message: 'x', type: 'success', isRead: false, relatedId: 'ann-1', createdAt: '2026-11-30T09:00:00.000Z' },
  ],
  unreadCount: 3,
}
const base = { 'GET /api/announcements': announcements, 'GET /api/notifications': { notifications: [], unreadCount: 0 } }

describe('announcement record', () => {
  it('shows the title, who wrote it and when, the text and the comments', async () => {
    mockApi(base)
    await renderScreen(<AnnouncementRecord id="ann-1" />, { role: 'user' })

    expect(headings()[0]).toBe('Final sınavları gözetmen müsaitliği')
    const text = pageText()
    expect(text).toContain('Duyuru')
    expect(text).toContain('30 Kasım 2026 Pazartesi')
    expect(text).toContain('Zeynep Arslan')
    expect(text).toContain('Aralık finalleri için müsait olduğunuz saatleri yazın.')
    expect(text).toContain('Yorumlar')
    expect(text).toContain('Salı günü müsaitim.')
    expect(text).toContain('Can Öztürk')
    expect(sent('GET', '/api/announcements')[0].query.get('department')).toBe('GMIM')
  })

  it('on a phone goes to the announcement list from a direct address', async () => {
    mockApi(base)
    await renderScreen(<AnnouncementRecord id="ann-1" />, { path: '/announcements/ann-1' })

    const link = findLink('Duyurular')!
    expect(link.getAttribute('href')).toBe('/announcements')
    await click(link)
    expect(nav.push).toHaveBeenCalledWith('/announcements')
  })

  it('on a phone goes back to the inbox it was opened from', async () => {
    mockApi(base)
    await renderArrived(<AnnouncementRecord id="ann-1" />, { path: '/announcements/ann-1', from: '/dashboard' })

    const link = findLink('Gelen kutusu')!
    expect(link.getAttribute('href')).toBe('/dashboard')
    await click(link)
    expect(nav.back).toHaveBeenCalledOnce()
  })

  // ADR-0029 madde 2: Duyurular is a list screen, so on a desktop too the announcement is the whole page under the
  // list's menu, "‹ Duyurular", no panel over the list; going back gives the list with focus on the row that opened it.
  it('on desktop is the whole page, back to the list with focus on its row', async () => {
    vi.stubGlobal('matchMedia', (query: string) => ({ matches: query.includes('min-width: 1024px') || query.includes('min-width: 1280px') || query.includes('pointer: fine'), media: query, addEventListener: () => {}, removeEventListener: () => {} }))
    mockApi(base)
    const recordPath = '/announcements/ann-2'
    function Routes() {
      useScreenHistory()
      return <RecordNavigationSession><main>{nav.pathname === recordPath ? <AnnouncementRecord id="ann-2" /> : <AnnouncementsScreen />}</main></RecordNavigationSession>
    }
    await renderScreen(<Routes />, { path: '/announcements' })
    const row = () => findLink(/^Bölüm kurulu toplantısı/)!
    await click(row())
    await flush()
    await flush()
    const page = () => document.querySelector<HTMLElement>('[data-part="record-page"]')
    await vi.waitFor(() => expect(page()?.querySelector('h1:not(.sr-only)')?.textContent).toBe('Bölüm kurulu toplantısı'))
    expect(document.querySelector('[data-part="record-panel"]')).toBeNull()
    expect(findLink(/^Bölüm kurulu toplantısı/)).toBeUndefined()

    await click(findLink('Duyurular')!)
    await vi.waitFor(() => expect(nav.pathname).toBe('/announcements'))
    await vi.waitFor(() => expect(document.activeElement).toBe(row()))
  })

  it('opening marks as read', async () => {
    mockApi({ ...base, 'GET /api/notifications': unread, 'PUT /api/notifications': { ok: true } })
    await renderScreen(<AnnouncementRecord id="ann-1" />, { role: 'user' })

    // Only this announcement's own notifications; the other announcement and the task notice stay unread.
    expect(sent('PUT', '/api/notifications').map((call) => call.body)).toEqual([{ notificationId: 'n-a' }])
  })

  it('a long URL in the body wraps', async () => {
    mockApi(base)
    await renderScreen(<AnnouncementRecord id="ann-1" />, { role: 'user' })

    const body = document.querySelector('[data-slot="announcement-body"]')!
    expect(body.textContent).toContain(longUrl)
    expect(body.getAttribute('data-wrap')).toBe('anywhere')
  })

  it('says so when the announcement is not there', async () => {
    mockApi(base)
    await renderScreen(<AnnouncementRecord id="gone" />, { role: 'user' })

    expect(pageText()).toContain('Duyuru bulunamadı')
    expect(pageText()).toContain('Silinmiş olabilir ya da görme yetkiniz yok.')
    expect(findLink('Duyurulara dön')?.getAttribute('href')).toBe('/announcements')
  })

  it('says the announcements could not be fetched when the request fails', async () => {
    mockApi({ ...base, 'GET /api/announcements': json({ error: 'X' }, 500) })
    await renderScreen(<AnnouncementRecord id="ann-1" />, { role: 'user' })

    expect(pageText()).toContain('Duyuru alınamadı.')
  })
})

describe('an announcement of the other department', () => {
  const byDepartment = (call: { query: URLSearchParams }) => (call.query.get('department') === 'DUIM' ? announcements : [])
  const departmentsAsked = () => sent('GET', '/api/announcements').map((call) => call.query.get('department'))

  it('a dekan, who sees both departments, still opens it from a notification', async () => {
    mockApi({ ...base, 'GET /api/announcements': byDepartment })
    await renderScreen(<AnnouncementRecord id="ann-1" />, { role: 'dekan', department: 'GMIM' })

    expect(headings()[0]).toBe('Final sınavları gözetmen müsaitliği')
    expect(departmentsAsked()).toEqual(['GMIM', 'DUIM'])
  })

  it('a dekan does not ask for the other department when the record is in the one being shown', async () => {
    mockApi({ ...base, 'GET /api/announcements': announcements })
    await renderScreen(<AnnouncementRecord id="ann-1" />, { role: 'dekan', department: 'GMIM' })

    expect(departmentsAsked()).toEqual(['GMIM'])
  })

  it('a dekan gets "not found" when neither department has it', async () => {
    mockApi({ ...base, 'GET /api/announcements': [] })
    await renderScreen(<AnnouncementRecord id="gone" />, { role: 'dekan', department: 'GMIM' })

    expect(pageText()).toContain('Duyuru bulunamadı')
  })

  it.each(['user', 'admin', 'baskan'] as const)('a %s never looks beyond their own department (ADR-0002)', async (role) => {
    mockApi({ ...base, 'GET /api/announcements': byDepartment })
    await renderScreen(<AnnouncementRecord id="ann-1" />, { role, department: 'GMIM' })

    expect(pageText()).toContain('Duyuru bulunamadı')
    expect(departmentsAsked()).toEqual(['GMIM'])
  })
})

describe('commenting', () => {
  it('user can comment, and the comment button waits for some text', async () => {
    mockApi({ ...base, 'PUT /api/announcements': { ok: true } })
    await renderScreen(<AnnouncementRecord id="ann-2" />, { role: 'user' })
    expect(findButton('Yorum ekle')?.disabled).toBe(true)
    await fill(byLabel('Yorumunuz'), '  Katılacağım  ')
    await press('Yorum ekle')

    expect(sent('PUT', '/api/announcements')[0].body).toEqual({ announcementId: 'ann-2', content: 'Katılacağım' })
    expect(notified).toHaveBeenCalledWith('Yorum eklendi.')
    expect(byLabel('Yorumunuz').value).toBe('')
  })

  it('shows the server refusal and no success when the comment fails', async () => {
    mockApi({ ...base, 'PUT /api/announcements': json({ error: 'X', message: 'Yorum eklenemedi' }, 400) })
    await renderScreen(<AnnouncementRecord id="ann-2" />, { role: 'user' })
    await fill(byLabel('Yorumunuz'), 'Merhaba')
    await press('Yorum ekle')

    expect(alerts().join()).toContain('Yorum eklenemedi')
    expect(notified).not.toHaveBeenCalled()
  })
})

describe('deleting', () => {
  // Delete is in the record head's "•••" menu (ADR-0017 3-B); the body has no delete button.
  const deleteButton = () => buttons().find((b) => labelOf(b) === 'Duyuru işlemleri')
  async function chooseDelete() {
    await press('Duyuru işlemleri')
    const item = [...document.querySelectorAll<HTMLElement>('[role="menuitem"]')].find((el) => el.textContent === 'Duyuruyu sil')!
    expect(item.hasAttribute('data-destructive')).toBe(true)
    await click(item)
  }

  it('user sees no delete', async () => {
    mockApi(base)
    await renderScreen(<AnnouncementRecord id="ann-1" />, { role: 'user' })

    expect(deleteButton()).toBeUndefined()
  })

  it.each(['admin', 'baskan', 'dekan'] as const)('%s can delete from the record', async (role) => {
    mockApi(base)
    await renderScreen(<AnnouncementRecord id="ann-1" />, { role })

    expect(deleteButton()?.closest('[data-slot="record-head"]')).not.toBeNull()
    expect(buttons().find((b) => labelOf(b) === 'Duyuruyu sil')).toBeUndefined()
  })

  it('manager can delete with a confirmation dialog that names the announcement and can be cancelled', async () => {
    mockApi({ ...base, 'DELETE /api/announcements': { ok: true } })
    await renderScreen(<AnnouncementRecord id="ann-2" />, { role: 'admin' })
    await chooseDelete()

    expect(headings()).toContain('Duyuru silinsin mi?')
    expect(pageText()).toContain('“Bölüm kurulu toplantısı” ve yorumları kalıcı olarak silinecek.')
    await press('Vazgeç')
    expect(sent('DELETE', '/api/announcements')).toHaveLength(0)
    expect(document.activeElement).toBe(deleteButton())
  })

  it('deleting sends that id once confirmed, says so after the server answers, and returns to the list', async () => {
    mockApi({ ...base, 'DELETE /api/announcements': { ok: true } })
    await renderScreen(<AnnouncementRecord id="ann-2" />, { role: 'admin' })
    await chooseDelete()
    expect(notified).not.toHaveBeenCalled()
    await press(/^Sil$/)

    expect(sent('DELETE', '/api/announcements')[0].query.get('id')).toBe('ann-2')
    expect(notified).toHaveBeenCalledWith('Duyuru silindi.')
    expect(nav.push).toHaveBeenCalledWith('/announcements')
  })
})
