import { beforeEach, describe, expect, it, vi } from 'vitest'

// notify() draws through Sonner's custom toast; the test reads the words the screen asked it to say.
const notified = vi.hoisted(() => vi.fn())
vi.mock('@/components/design-system/notice', () => ({ notify: notified, NoticeHost: () => null }))

import { AnnouncementsScreen } from '@/features/announcements/components/announcements-screen'
import { PAGE } from '@/test/copy'
import { alerts, buttons, byLabel, fill, findButton, findLink, headings, json, links, mockApi, pageText, press, renderScreen, sent, status } from '@/test/screen'

beforeEach(() => notified.mockClear())

const announcements = [
  {
    id: 'ann-1', title: 'Final sınavları gözetmen müsaitliği', content: 'Aralık finalleri için müsait olduğunuz saatleri bu hafta içinde yazın.',
    createdAt: '2026-11-30T09:00:00.000Z', updatedAt: '2026-11-30T09:00:00.000Z', author: { id: 'admin-1', name: 'Zeynep Arslan', role: 'admin' },
    comments: [{ id: 'c-1', content: 'Salı günü müsaitim.', createdAt: '2026-11-30T10:00:00.000Z', author: { id: 'user-1', name: 'Can Öztürk', role: 'user' } }],
  },
  {
    id: 'ann-2', title: 'Bölüm kurulu toplantısı', content: 'Toplantı Perşembe günü yapılacak.',
    createdAt: '2026-11-28T09:00:00.000Z', updatedAt: '2026-11-28T09:00:00.000Z', author: { id: 'baskan-1', name: 'Bölüm Başkanı', role: 'baskan' }, comments: [],
  },
  {
    id: 'ann-3', title: 'Yıllık izin takvimi', content: 'İzin taleplerinizi ay sonuna kadar iletin.',
    createdAt: '2026-11-20T09:00:00.000Z', updatedAt: '2026-11-20T09:00:00.000Z', author: { id: 'admin-1', name: 'Zeynep Arslan', role: 'admin' }, comments: [],
  },
]
const unread = (announcementId: string) => ({
  notifications: [{ id: `n-${announcementId}`, title: 'Yeni Duyuru', message: 'x', type: 'info', isRead: false, relatedId: announcementId, createdAt: '2026-11-30T09:00:00.000Z' }],
  unreadCount: 1,
})
const nothingUnread = { notifications: [], unreadCount: 0 }
const read = { 'GET /api/announcements': announcements, 'GET /api/notifications': nothingUnread }
const h2 = () => [...document.body.querySelectorAll('h2')].map((el) => el.textContent?.trim())

describe('announcements list', () => {
  it('newest unread announcement is the focus', async () => {
    mockApi({ ...read, 'GET /api/notifications': unread('ann-2') })
    await renderScreen(<AnnouncementsScreen />, { role: 'user' })

    // The older one is unread, so it leads; the newest read one drops into the list.
    expect(headings()[0]).toBe(PAGE.announcements)
    expect(h2()[0]).toBe('Bölüm kurulu toplantısı')
    expect(pageText()).toContain('Toplantı Perşembe günü yapılacak.')
    expect(findLink(/Final sınavları gözetmen müsaitliği/)).toBeDefined()
  })

  it('the newest one leads when everything is read', async () => {
    mockApi(read)
    await renderScreen(<AnnouncementsScreen />, { role: 'user' })

    expect(h2()[0]).toBe('Final sınavları gözetmen müsaitliği')
    expect(pageText()).toContain('Aralık finalleri için müsait olduğunuz saatleri')
  })

  // DESIGN.md "Layout" (Peek): the announcement open beside the list is marked in the list.
  it('marks the row of the announcement open beside the list', async () => {
    mockApi(read)
    await renderScreen(<AnnouncementsScreen />, { role: 'user', path: '/announcements/ann-3' })

    expect(findLink(/Yıllık izin takvimi/)!.getAttribute('aria-current')).toBe('true')
    expect(findLink(/Bölüm kurulu toplantısı/)!.hasAttribute('aria-current')).toBe(false)
  })

  it('others are single lines with a date', async () => {
    mockApi(read)
    await renderScreen(<AnnouncementsScreen />, { role: 'user' })

    expect(h2()).toContain('Önceki duyurular')
    const row = findLink(/Bölüm kurulu toplantısı/)!
    expect(row.getAttribute('href')).toBe('/announcements/ann-2')
    expect(row.textContent).toContain('Bölüm Başkanı, 28 Kas')
    // A row is title and meta only: no body text, no comment count.
    expect(row.textContent).not.toContain('Toplantı Perşembe')
    expect(pageText()).not.toContain('yorum')
  })

  it('every announcement links to its own record', async () => {
    mockApi(read)
    await renderScreen(<AnnouncementsScreen />, { role: 'user' })

    expect(links().map((a) => a.getAttribute('href'))).toEqual(expect.arrayContaining(['/announcements/ann-1', '/announcements/ann-2', '/announcements/ann-3']))
    expect(sent('GET', '/api/announcements')[0].query.get('department')).toBe('GMIM')
  })

  it('user sees no create or delete', async () => {
    mockApi(read)
    await renderScreen(<AnnouncementsScreen />, { role: 'user' })

    expect(findButton('Yeni duyuru')).toBeUndefined()
    expect(buttons().filter((b) => /sil/i.test(b.textContent ?? ''))).toHaveLength(0)
  })
})

describe('creating an announcement', () => {
  it.each(['admin', 'baskan', 'dekan'] as const)('%s sees the new announcement button', async (role) => {
    mockApi(read)
    await renderScreen(<AnnouncementsScreen />, { role })

    expect(findButton('Yeni duyuru')).toBeDefined()
  })

  it('offers Next on the announcement title keyboard', async () => {
    mockApi(read)
    await renderScreen(<AnnouncementsScreen />, { role: 'admin' })
    await press('Yeni duyuru')
    expect(byLabel('Başlık').getAttribute('enterkeyhint')).toBe('next')
  })

  it('manager can create in a dialog that publishes to the department being shown', async () => {
    mockApi({ ...read, 'POST /api/announcements': { id: 'ann-9' } })
    await renderScreen(<AnnouncementsScreen />, { role: 'dekan', department: 'DUIM', search: 'department=DUIM' })
    expect(() => byLabel('Başlık')).toThrow()
    await press('Yeni duyuru')
    await fill(byLabel('Başlık'), 'Yurtdışı telafisi')
    await fill(byLabel<HTMLTextAreaElement>('İçerik'), 'Dönenler için telafi puanı hesaplanacak.')
    await press('Yayınla')

    expect(sent('POST', '/api/announcements')[0].body).toEqual({ title: 'Yurtdışı telafisi', content: 'Dönenler için telafi puanı hesaplanacak.', department: 'DUIM' })
    expect(notified).toHaveBeenCalledWith('Duyuru yayınlandı.')
    expect(() => byLabel('Başlık')).toThrow()
  })

  it('shows the server refusal inside the dialog and says nothing is published', async () => {
    mockApi({ ...read, 'POST /api/announcements': json({ error: 'VALIDATION_ERROR', message: 'Başlık gerekli' }, 400) })
    await renderScreen(<AnnouncementsScreen />, { role: 'admin' })
    await press('Yeni duyuru')
    await press('Yayınla')

    expect(alerts().join()).toContain('Başlık gerekli')
    expect(notified).not.toHaveBeenCalled()
    expect(byLabel('Başlık')).toBeDefined()
  })

  it('the list has one button, the new announcement one', async () => {
    mockApi(read)
    await renderScreen(<AnnouncementsScreen />, { role: 'admin' })

    expect(buttons().map((b) => b.textContent?.trim())).toEqual(['Yeni duyuru'])
  })
})

describe('announcements states', () => {
  it('shows a status region while loading', async () => {
    mockApi({ 'GET /api/announcements': () => new Promise(() => {}), 'GET /api/notifications': nothingUnread })
    await renderScreen(<AnnouncementsScreen />)

    expect(status().map((el) => el.getAttribute('aria-label'))).toContain('Yükleniyor')
  })

  it('shows the empty state text', async () => {
    mockApi({ 'GET /api/announcements': [], 'GET /api/notifications': nothingUnread })
    await renderScreen(<AnnouncementsScreen />)

    expect(pageText()).toContain('Henüz duyuru yok.')
  })

  it('shows an error with a retry button', async () => {
    let attempt = 0
    mockApi({ 'GET /api/announcements': () => (++attempt === 1 ? json({ error: 'X' }, 500) : announcements), 'GET /api/notifications': nothingUnread })
    await renderScreen(<AnnouncementsScreen />)

    expect(alerts().join()).toContain('Duyurular alınamadı')
    await press('Yeniden dene')
    expect(pageText()).toContain('Bölüm kurulu toplantısı')
  })
})
