import { beforeEach, describe, expect, it, vi } from 'vitest'

const notified = vi.hoisted(() => vi.fn())
vi.mock('@/components/design-system/notice', () => ({ notify: notified, NoticeHost: () => null }))

import { PAGE } from '@/test/copy'
import { CategoriesScreen } from '@/features/management/categories/categories-screen'
import { alerts, buttons, byLabel, fill, findButton, headings, json, mockApi, pageText, press, renderScreen, sent, status } from '@/test/screen'

beforeEach(() => notified.mockClear())

const categories = [
  { id: 'c-1', name: 'Tuzla haftaiçi 1 sınav', points: 1, description: 'Normal hafta içi sınavı', isActive: true },
  { id: 'c-2', name: 'Tuzla haftaiçi 1 sınav (havuz dersleri)', points: 2, description: null, isActive: true },
]
const open = async () => { await press('Yeni barem') }

describe('point categories screen', () => {
  it('manager sees each barem as a row with its points on the right and its description under the name', async () => {
    mockApi({ 'GET /api/categories': categories })
    await renderScreen(<CategoriesScreen />, { role: 'admin' })

    expect(headings()).toContain(PAGE.categories)
    expect(pageText()).toContain('Baremler iki bölümde ortaktır.')
    const rows = [...document.querySelectorAll('[data-part="row"]')]
    expect(rows.map((row) => row.querySelector('[data-slot="title"]')?.textContent)).toEqual(['Tuzla haftaiçi 1 sınav', 'Tuzla haftaiçi 1 sınav (havuz dersleri)'])
    expect(rows.map((row) => row.querySelector('[data-slot="value"]')?.textContent)).toEqual(['1 puan', '2 puan'])
    expect(rows[0].querySelector('[data-slot="meta"]')?.textContent).toBe('Normal hafta içi sınavı')
    expect(rows[1].querySelector('[data-slot="meta"]')).toBeNull()
  })

  it('the list has one button, the new barem one, and the form waits in a dialog', async () => {
    mockApi({ 'GET /api/categories': categories })
    await renderScreen(<CategoriesScreen />, { role: 'admin' })

    expect(buttons().map((b) => b.textContent?.trim())).toEqual(['Yeni barem'])
    expect(() => byLabel('Kategori adı')).toThrow()
    await open()
    expect(byLabel('Kategori adı')).toBeDefined()
    expect(byLabel('Puan')).toBeDefined()
    expect(byLabel('Açıklama')).toBeDefined()
  })

  it('offers Next on the category name keyboard', async () => {
    mockApi({ 'GET /api/categories': categories })
    await renderScreen(<CategoriesScreen />, { role: 'admin' })
    await open()
    expect(byLabel('Kategori adı').getAttribute('enterkeyhint')).toBe('next')
  })

  it('new barem opens in a dialog, adds with the points as a number, and says so after the server answers', async () => {
    mockApi({ 'GET /api/categories': categories, 'POST /api/categories': { id: 'c-3' } })
    await renderScreen(<CategoriesScreen />, { role: 'admin' })
    await open()
    await fill(byLabel('Kategori adı'), 'Maslak haftasonu 1 sınav')
    await fill(byLabel('Puan'), '5')
    await press('Barem ekle')

    expect(sent('POST', '/api/categories')[0].body).toMatchObject({ name: 'Maslak haftasonu 1 sınav', points: 5 })
    expect(notified).toHaveBeenCalledWith('Puan baremi eklendi.')
    expect(() => byLabel('Kategori adı')).toThrow()
    await open()
    expect(byLabel('Kategori adı').value).toBe('')
  })

  it('an empty points field is sent as no number, never as 0', async () => {
    mockApi({ 'GET /api/categories': categories, 'POST /api/categories': json({ error: 'VALIDATION_ERROR', message: 'Puan 0 ile 1000 arasında bir tam sayı olmalı' }, 400) })
    await renderScreen(<CategoriesScreen />, { role: 'admin' })
    await open()
    await fill(byLabel('Kategori adı'), 'Maslak haftasonu 1 sınav')
    await press('Barem ekle')

    expect(sent('POST', '/api/categories')[0].body).toMatchObject({ points: null })
    expect(alerts().join()).toContain('Puan 0 ile 1000 arasında bir tam sayı olmalı')
  })

  it('shows the refusal in the dialog, keeps the typed name and says nothing was added', async () => {
    mockApi({ 'GET /api/categories': categories, 'POST /api/categories': json({ error: 'FORBIDDEN', message: 'Bu işlem için yetkiniz yok.' }, 403) })
    await renderScreen(<CategoriesScreen />, { role: 'admin' })
    await open()
    await fill(byLabel('Kategori adı'), 'Maslak haftasonu 1 sınav')
    await fill(byLabel('Puan'), '5')
    await press('Barem ekle')

    expect(alerts().join()).toContain('Bu işlem için yetkiniz yok.')
    expect(notified).not.toHaveBeenCalled()
    expect(byLabel('Kategori adı').value).toBe('Maslak haftasonu 1 sınav')
  })

  it('shows the empty state text', async () => {
    mockApi({ 'GET /api/categories': [] })
    await renderScreen(<CategoriesScreen />, { role: 'admin' })

    expect(pageText()).toContain('Henüz puan baremi yok.')
  })

  it('shows an error with a retry button', async () => {
    let attempt = 0
    mockApi({ 'GET /api/categories': () => (++attempt === 1 ? json({ error: 'X' }, 500) : categories) })
    await renderScreen(<CategoriesScreen />, { role: 'admin' })

    expect(alerts().join()).toContain('Baremler yüklenemedi')
    await press('Yeniden dene')
    expect(pageText()).toContain('Tuzla haftaiçi 1 sınav')
  })

  it('shows a status region and no empty text while loading', async () => {
    mockApi({ 'GET /api/categories': () => new Promise(() => {}) })
    await renderScreen(<CategoriesScreen />, { role: 'admin' })

    expect(status().map((el) => el.getAttribute('aria-label'))).toContain('Yükleniyor')
    expect(pageText()).not.toContain('Henüz puan baremi yok.')
    expect(findButton('Yeni barem')).toBeDefined()
  })
})
