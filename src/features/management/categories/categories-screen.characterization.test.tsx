import { describe, expect, it } from 'vitest'
import { PAGE } from '@/test/copy'
import { CategoriesScreen } from '@/features/management/categories/categories-screen'
import { submit } from '@/test/render'
import { alerts, byLabel, fill, headings, json, mockApi, pageText, press, renderScreen, sent, toast } from '@/test/screen'

const categories = [
  { id: 'c-1', name: 'Tuzla haftaiçi 1 sınav', points: 1, description: 'Normal hafta içi sınavı', isActive: true },
  { id: 'c-2', name: 'Tuzla haftaiçi 1 sınav (havuz dersleri)', points: 2, description: null, isActive: true },
]

describe('point categories screen', () => {
  it('manager sees each barem with its points and description', async () => {
    mockApi({ 'GET /api/categories': categories })
    await renderScreen(<CategoriesScreen />, { role: 'admin' })

    expect(headings()).toContain(PAGE.categories)
    expect(pageText()).toContain('Tuzla haftaiçi 1 sınav (havuz dersleri)')
    expect(pageText()).toContain('1 puan')
    expect(pageText()).toContain('2 puan')
    expect(pageText()).toContain('Normal hafta içi sınavı')
    expect(pageText()).toContain('Açıklama yok.')
  })

  it('adds a barem with the points as a number, and says so after the server answers', async () => {
    mockApi({ 'GET /api/categories': categories, 'POST /api/categories': { id: 'c-3' } })
    await renderScreen(<CategoriesScreen />, { role: 'admin' })
    await fill(byLabel('Kategori adı'), 'Maslak haftasonu 1 sınav')
    await fill(byLabel('Puan'), '5')
    await submit(byLabel('Kategori adı').closest('form')!)

    expect(sent('POST', '/api/categories')[0].body).toMatchObject({ name: 'Maslak haftasonu 1 sınav', points: 5 })
    expect(toast.success).toHaveBeenCalledWith('Puan baremi eklendi')
    expect(byLabel('Kategori adı').value).toBe('')
  })

  it('shows the refusal and keeps the typed name when adding fails', async () => {
    mockApi({ 'GET /api/categories': categories, 'POST /api/categories': json({ error: 'FORBIDDEN', message: 'Bu işlem için yetkiniz yok.' }, 403) })
    await renderScreen(<CategoriesScreen />, { role: 'admin' })
    await fill(byLabel('Kategori adı'), 'Maslak haftasonu 1 sınav')
    await submit(byLabel('Kategori adı').closest('form')!)

    expect(toast.error).toHaveBeenCalledWith('Bu işlem için yetkiniz yok.')
    expect(toast.success).not.toHaveBeenCalled()
    expect(byLabel('Kategori adı').value).toBe('Maslak haftasonu 1 sınav')
  })

  it('shows the empty state text', async () => {
    mockApi({ 'GET /api/categories': [] })
    await renderScreen(<CategoriesScreen />, { role: 'admin' })

    expect(headings()).toContain('Puan baremi yok')
  })

  it('shows an error with a retry button', async () => {
    let attempt = 0
    mockApi({ 'GET /api/categories': () => (++attempt === 1 ? json({ error: 'X' }, 500) : categories) })
    await renderScreen(<CategoriesScreen />, { role: 'admin' })

    expect(alerts().join()).toContain('Baremler yüklenemedi')
    await press('Yeniden dene')
    expect(pageText()).toContain('Tuzla haftaiçi 1 sınav')
  })

  it('shows no empty text while loading', async () => {
    mockApi({ 'GET /api/categories': () => new Promise(() => {}) })
    await renderScreen(<CategoriesScreen />, { role: 'admin' })

    expect(headings()).not.toContain('Puan baremi yok')
  })
})
