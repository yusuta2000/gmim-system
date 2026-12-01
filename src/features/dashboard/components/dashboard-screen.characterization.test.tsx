import { describe, expect, it } from 'vitest'
import { DashboardScreen } from '@/features/dashboard/components/dashboard-screen'
import { dashboardAssistant, dashboardManager } from '@/test/fixtures'
import { findButton, findLink, headings, json, mockApi, pageText, press, renderScreen, sent, status } from '@/test/screen'

const never = () => new Promise(() => {})

describe('dashboard for an Ar.Gör', () => {
  it('user sees their greeting, what to do next, their own numbers and recent task', async () => {
    mockApi({ 'GET /api/dashboard': dashboardAssistant })
    await renderScreen(<DashboardScreen />, { role: 'user' })

    expect(headings()).toContain('Merhaba, Can Öztürk')
    expect(headings()).toContain('1 görev yanıtınızı bekliyor')
    expect(findLink('Görevlere git')?.getAttribute('href')).toBe('/tasks')
    for (const label of ['Toplam puan', 'Sıranız', 'Bekleyen görev', 'Onaylı görev']) expect(pageText()).toContain(label)
    expect(pageText()).toContain('3 / 10')
    expect(pageText()).toContain('GEM 312E Gemi Makineleri II final sınavı gözetmenliği')
    expect(pageText()).toContain('5 puan')
    expect(pageText()).toContain('Yanıt bekliyor')
    expect(sent('GET', '/api/dashboard')[0].query.get('department')).toBe('GMIM')
  })

  it('user does not see the department ranking list', async () => {
    mockApi({ 'GET /api/dashboard': dashboardAssistant })
    await renderScreen(<DashboardScreen />, { role: 'user' })

    expect(headings()).not.toContain('Puan sıralaması')
    expect(pageText()).not.toContain('Emre Aydın')
  })
})

describe('dashboard for a manager', () => {
  it('manager sees the approvals shortcut, the ranking and the exams that miss supervisors', async () => {
    mockApi({ 'GET /api/dashboard': dashboardManager })
    await renderScreen(<DashboardScreen />, { role: 'admin' })

    expect(headings()).toContain('Merhaba, Zeynep Arslan')
    expect(findLink('Onaylara git')?.getAttribute('href')).toBe('/management/approvals')
    expect(headings()).toContain('Puan sıralaması')
    const ranking = [...document.querySelectorAll('ol li')].map((li) => li.textContent)
    expect(ranking[0]).toContain('1')
    expect(ranking[0]).toContain('Emre Aydın')
    expect(ranking[0]).toContain('8')
    expect(ranking).toHaveLength(5)
    expect(pageText()).toContain('1 eksik')
  })

  it('dekan keeps the chosen department on every link', async () => {
    mockApi({ 'GET /api/dashboard': { ...dashboardManager, context: { ...dashboardManager.context, department: 'DUIM' } } })
    await renderScreen(<DashboardScreen />, { role: 'dekan', department: 'DUIM', search: 'department=DUIM' })

    expect(sent('GET', '/api/dashboard')[0].query.get('department')).toBe('DUIM')
    expect(findLink('Onaylara git')?.getAttribute('href')).toBe('/management/approvals?department=DUIM')
    expect(findLink('Tümünü gör')?.getAttribute('href')).toBe('/tasks?department=DUIM')
  })
})

describe('dashboard states', () => {
  it('shows a status region while loading', async () => {
    mockApi({ 'GET /api/dashboard': never })
    await renderScreen(<DashboardScreen />)

    expect(status().map((el) => el.getAttribute('aria-label'))).toContain('Özet yükleniyor')
    expect(headings()).not.toContain('Merhaba, Can Öztürk')
  })

  it('shows an error with a retry button that asks again', async () => {
    let attempt = 0
    mockApi({ 'GET /api/dashboard': () => (++attempt === 1 ? json({ error: 'SERVER' }, 500) : dashboardAssistant) })
    await renderScreen(<DashboardScreen />)

    expect(headings()).toContain('Özet yüklenemedi')
    expect(findButton('Yeniden dene')).toBeDefined()
    await press('Yeniden dene')
    expect(sent('GET', '/api/dashboard')).toHaveLength(2)
    expect(headings()).toContain('Merhaba, Can Öztürk')
  })

  it('shows the empty state text when there are no tasks and no exams', async () => {
    mockApi({ 'GET /api/dashboard': { ...dashboardAssistant, recentTasks: [], upcomingExams: [] } })
    await renderScreen(<DashboardScreen />)

    expect(pageText()).toContain('Henüz görev kaydı yok')
    expect(pageText()).toContain('Yaklaşan sınav bulunmuyor.')
  })
})
