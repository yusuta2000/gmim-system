import { describe, expect, it } from 'vitest'
import { DashboardScreen } from '@/features/dashboard/components/dashboard-screen'
import { dashboardAssistant, dashboardManager } from '@/test/fixtures'
import { DASHBOARD, PAGE } from '@/test/copy'
import { findButton, findLink, getByRole, headings, json, labelled, mockApi, pageText, press, queryAllByRole, renderScreen, sent, status } from '@/test/screen'

const never = () => new Promise(() => {})

describe('dashboard for an Ar.Gör', () => {
  it('user sees their greeting, what to do next, their own numbers and recent task', async () => {
    mockApi({ 'GET /api/dashboard': dashboardAssistant })
    await renderScreen(<DashboardScreen />, { role: 'user' })

    expect(headings()).toContain(PAGE.greeting('Can Öztürk'))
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

    expect(queryAllByRole('region', { name: DASHBOARD.rankingRegion })).toHaveLength(0)
    expect(pageText()).not.toContain('Emre Aydın')
  })
})

describe('dashboard for a manager', () => {
  it('manager sees the approvals shortcut, the ranking and the exams that miss supervisors', async () => {
    mockApi({ 'GET /api/dashboard': dashboardManager })
    await renderScreen(<DashboardScreen />, { role: 'admin' })

    expect(headings()).toContain(PAGE.greeting('Zeynep Arslan'))
    expect(findLink('Onaylara git')?.getAttribute('href')).toBe('/management/approvals')
    const ranking = queryAllByRole('listitem', { within: getByRole('region', { name: DASHBOARD.rankingRegion }) })
    expect(ranking).toHaveLength(5)
    ;[['Emre Aydın', 8], ['Mehmet Kaplan', 10], ['Can Öztürk', 10], ['Burak Demir', 10], ['Selin Korkmaz', 10]].forEach(([name, points], index) => {
      expect(ranking[index].textContent).toContain(name as string)
      expect(labelled(ranking[index], DASHBOARD.rankLabel(index + 1))).toHaveLength(1)
      expect(labelled(ranking[index], DASHBOARD.pointsLabel(points as number))).toHaveLength(1)
    })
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
    expect(headings()).not.toContain(PAGE.greeting('Can Öztürk'))
  })

  it('shows an error with a retry button that asks again', async () => {
    let attempt = 0
    mockApi({ 'GET /api/dashboard': () => (++attempt === 1 ? json({ error: 'SERVER' }, 500) : dashboardAssistant) })
    await renderScreen(<DashboardScreen />)

    expect(headings()).toContain('Özet yüklenemedi')
    expect(findButton('Yeniden dene')).toBeDefined()
    await press('Yeniden dene')
    expect(sent('GET', '/api/dashboard')).toHaveLength(2)
    expect(headings()).toContain(PAGE.greeting('Can Öztürk'))
  })

  it('shows the empty state text when there are no tasks and no exams', async () => {
    mockApi({ 'GET /api/dashboard': { ...dashboardAssistant, recentTasks: [], upcomingExams: [] } })
    await renderScreen(<DashboardScreen />)

    expect(pageText()).toContain('Henüz görev kaydı yok')
    expect(pageText()).toContain('Yaklaşan sınav bulunmuyor.')
  })
})
