import { createElement } from 'react'
import { describe, expect, it } from 'vitest'
import { DashboardScreen } from '@/features/dashboard/components/dashboard-screen'
import { dashboardAssistant } from '@/test/fixtures'
import { findLink, mockApi, pageText, renderScreen } from '@/test/screen'

describe('dashboard content that must survive narrow screens', () => {
  it('opens exams inside the existing calendar route', async () => {
    mockApi({ 'GET /api/dashboard': dashboardAssistant })
    await renderScreen(createElement(DashboardScreen))

    expect(findLink('Aç')?.getAttribute('href')).toBe('/calendar?domain=exams')
  })

  it('keeps a very long task description whole in the page', async () => {
    const long = 'Erasmus+ değişim programı başvurularının ön değerlendirmesi ve bölüm koordinatörlüğüne raporlanması '.repeat(3).trim()
    mockApi({ 'GET /api/dashboard': { ...dashboardAssistant, recentTasks: [{ ...dashboardAssistant.recentTasks[0], description: long }] } })
    await renderScreen(createElement(DashboardScreen))

    expect(pageText()).toContain(long)
  })
})
