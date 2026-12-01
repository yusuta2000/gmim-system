import { createElement } from 'react'
import { describe, expect, it, vi } from 'vitest'

vi.mock('@/components/design-system/notice', () => ({ notify: vi.fn(), NoticeHost: () => null }))

import { DashboardScreen } from '@/features/dashboard/components/dashboard-screen'
import { dashboardAssistant } from '@/test/fixtures'
import { mockApi, pageText, renderScreen } from '@/test/screen'

describe('inbox content that must survive narrow screens', () => {
  it('keeps a very long update title whole in the page and in the row title', async () => {
    const long = 'Erasmus+ değişim programı başvurularının ön değerlendirmesi ve bölüm koordinatörlüğüne raporlanması '.repeat(3).trim()
    mockApi({ 'GET /api/dashboard': { ...dashboardAssistant, recent: [{ ...dashboardAssistant.recent[0], description: long }] } })
    await renderScreen(createElement(DashboardScreen))

    expect(pageText()).toContain(long)
    expect(document.querySelector(`[data-slot="title"][title="${long}"]`)).not.toBeNull()
  })
})
