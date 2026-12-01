import { describe, expect, it } from 'vitest'
import { AnnouncementsScreen } from '@/features/announcements/components/announcements-screen'
import { PAGE } from '@/test/copy'
import { submit } from '@/test/render'
import { alerts, buttons, byLabel, fill, findButton, headings, json, labelOf, mockApi, pageText, press, renderScreen, sent, status, toast } from '@/test/screen'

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
]
const read = { 'GET /api/announcements': announcements }
const deleteButtons = () => buttons().filter((b) => /duyurusunu sil$/.test(labelOf(b)))

describe('announcements for an Ar.Gör', () => {
  it('user reads each announcement with its author, role, text and comments', async () => {
    mockApi(read)
    await renderScreen(<AnnouncementsScreen />, { role: 'user' })

    expect(headings()).toEqual(expect.arrayContaining([PAGE.announcements, 'Final sınavları gözetmen müsaitliği', 'Bölüm kurulu toplantısı']))
    expect(pageText()).toContain('Aralık finalleri için müsait olduğunuz saatleri')
    expect(pageText()).toContain('Zeynep Arslan')
    expect(pageText()).toContain('Temsilci')
    expect(pageText()).toContain('Bölüm Başkanı')
    expect(pageText()).toContain('1 yorum')
    expect(pageText()).toContain('0 yorum')
    expect(pageText()).toContain('Salı günü müsaitim.')
    expect(sent('GET', '/api/announcements')[0].query.get('department')).toBe('GMIM')
  })

  it('user cannot publish or delete', async () => {
    mockApi(read)
    await renderScreen(<AnnouncementsScreen />, { role: 'user' })

    expect(findButton('Yayınla')).toBeUndefined()
    expect(() => byLabel('Başlık')).toThrow()
    expect(deleteButtons()).toHaveLength(0)
  })

  it('user can comment, and the comment button waits for some text', async () => {
    mockApi({ ...read, 'PUT /api/announcements': { ok: true } })
    await renderScreen(<AnnouncementsScreen />, { role: 'user' })
    expect(findButton('Yorum ekle')?.disabled).toBe(true)
    await fill(document.getElementById('comment-ann-2') as HTMLInputElement, '  Katılacağım  ')
    await submit(document.getElementById('comment-ann-2')!.closest('form')!)

    expect(sent('PUT', '/api/announcements')[0].body).toEqual({ announcementId: 'ann-2', content: 'Katılacağım' })
    expect(toast.success).toHaveBeenCalledWith('Yorum eklendi')
  })
})

describe('announcements for a manager', () => {
  it.each(['admin', 'baskan', 'dekan'] as const)('%s sees the publish form and a delete button on every announcement', async (role) => {
    mockApi(read)
    await renderScreen(<AnnouncementsScreen />, { role })

    expect(pageText()).toContain('Yeni duyuru')
    expect(findButton('Yayınla')).toBeDefined()
    expect(deleteButtons()).toHaveLength(2)
  })

  it('publishes to the department being shown and clears the form after the server answers', async () => {
    mockApi({ ...read, 'POST /api/announcements': { id: 'ann-3' } })
    await renderScreen(<AnnouncementsScreen />, { role: 'dekan', department: 'DUIM', search: 'department=DUIM' })
    await fill(byLabel('Başlık'), 'Yurtdışı telafisi')
    await fill(byLabel<HTMLTextAreaElement>('İçerik'), 'Dönenler için telafi puanı hesaplanacak.')
    await submit(byLabel('Başlık').closest('form')!)

    expect(sent('POST', '/api/announcements')[0].body).toEqual({ title: 'Yurtdışı telafisi', content: 'Dönenler için telafi puanı hesaplanacak.', department: 'DUIM' })
    expect(toast.success).toHaveBeenCalledWith('Duyuru yayınlandı')
    expect(byLabel('Başlık').value).toBe('')
  })

  it('shows the server refusal and no success when publishing fails', async () => {
    mockApi({ ...read, 'POST /api/announcements': json({ error: 'VALIDATION_ERROR', message: 'Başlık gerekli' }, 400) })
    await renderScreen(<AnnouncementsScreen />, { role: 'admin' })
    await submit(byLabel('Başlık').closest('form')!)

    expect(toast.error).toHaveBeenCalledWith('Başlık gerekli')
    expect(toast.success).not.toHaveBeenCalled()
  })

  it('deleting asks first, names the announcement, and sends nothing when cancelled', async () => {
    mockApi({ ...read, 'DELETE /api/announcements': { ok: true } })
    await renderScreen(<AnnouncementsScreen />, { role: 'admin' })
    await press('Bölüm kurulu toplantısı duyurusunu sil')

    expect(headings()).toContain('Duyuruyu sil?')
    expect(pageText()).toContain('“Bölüm kurulu toplantısı” duyurusu ve tüm yorumları kalıcı olarak silinecek.')
    await press('Vazgeç')
    expect(sent('DELETE', '/api/announcements')).toHaveLength(0)
  })

  it('deleting sends that announcement id once confirmed', async () => {
    mockApi({ ...read, 'DELETE /api/announcements': { ok: true } })
    await renderScreen(<AnnouncementsScreen />, { role: 'admin' })
    await press('Bölüm kurulu toplantısı duyurusunu sil')
    await press('Duyuruyu sil')

    expect(sent('DELETE', '/api/announcements')[0].query.get('id')).toBe('ann-2')
    expect(toast.success).toHaveBeenCalledWith('Duyuru silindi')
  })
})

describe('announcements states', () => {
  it('shows a status region while loading', async () => {
    mockApi({ 'GET /api/announcements': () => new Promise(() => {}) })
    await renderScreen(<AnnouncementsScreen />)

    expect(status().map((el) => el.getAttribute('aria-label'))).toContain('Duyurular yükleniyor')
  })

  it('shows the empty state text', async () => {
    mockApi({ 'GET /api/announcements': [] })
    await renderScreen(<AnnouncementsScreen />)

    expect(headings()).toContain('Henüz duyuru yok')
  })

  it('shows an error with a retry button', async () => {
    let attempt = 0
    mockApi({ 'GET /api/announcements': () => (++attempt === 1 ? json({ error: 'X' }, 500) : announcements) })
    await renderScreen(<AnnouncementsScreen />)

    expect(alerts().join()).toContain('Duyurular yüklenemedi')
    await press('Yeniden dene')
    expect(headings()).toContain('Bölüm kurulu toplantısı')
  })
})
