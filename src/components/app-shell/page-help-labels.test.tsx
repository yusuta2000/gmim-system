import { describe, expect, it } from 'vitest'
import type { ReactElement } from 'react'
import { pageHelpFor } from '@/components/app-shell/page-help-content'
import { getNavigationItems } from '@/components/navigation/nav-config'
import { AccountScreen } from '@/features/account/account-screen'
import { DashboardScreen } from '@/features/dashboard/components/dashboard-screen'
import { AnnouncementsScreen } from '@/features/announcements/components/announcements-screen'
import { TasksScreen } from '@/features/tasks/components/tasks-screen'
import { dashboardAssistant, GEM_TASK, MINUTES_TASK, pointsResponse, taskPage } from '@/test/fixtures'
import { buttons, labelOf, links, mockApi, renderScreen } from '@/test/screen'

// The Ar.Gör's own screens, with data that shows every control they can use (a task waiting for their answer, an announcement to open).
const screens: Record<string, { ui: ReactElement; api: Record<string, unknown> }> = {
  '/dashboard': { ui: <DashboardScreen />, api: { 'GET /api/dashboard': dashboardAssistant } },
  '/tasks': {
    ui: <TasksScreen />,
    api: { 'GET /api/tasks': taskPage([GEM_TASK, MINUTES_TASK]), 'GET /api/categories': [{ id: 'cat-tutanak', name: 'Tutanak', points: 2, isActive: true }] },
  },
  '/announcements': {
    ui: <AnnouncementsScreen />,
    api: { 'GET /api/notifications': { notifications: [], unreadCount: 0 }, 'GET /api/announcements': [{ id: 'ann-1', title: 'Bölüm kurulu', content: 'Perşembe.', createdAt: '2026-11-28T09:00:00.000Z', updatedAt: '2026-11-28T09:00:00.000Z', author: { id: 'admin-1', name: 'Zeynep Arslan', role: 'admin' }, comments: [] }] },
  },
  '/account': { ui: <AccountScreen />, api: { 'GET /api/points': pointsResponse('user') } },
}

const user = { id: 'user-1', role: 'user', department: 'GMIM' } as const
const quoted = (text: string) => [...text.matchAll(/"([^"]+)"/g)].map((match) => match[1])
const helpPages = [...getNavigationItems(user).map((item) => item.href), '/account']
  .map((href) => ({ href, controls: pageHelpFor(href, 'user')!.items.flatMap(quoted) }))
  .filter((page) => page.controls.length > 0)

describe('Ar.Gör help names real controls', () => {
  it('every page whose help names a control has a rendered screen in this test', () => {
    expect(helpPages.map((page) => page.href).filter((href) => !screens[href])).toEqual([])
  })

  it.each(helpPages)('$href: each quoted control is a button or link the Ar.Gör sees', async ({ href, controls }) => {
    mockApi(screens[href].api)
    await renderScreen(screens[href].ui, { role: 'user', path: href })
    const labels = new Set([...buttons(), ...links()].map(labelOf))
    expect(controls.filter((control) => !labels.has(control))).toEqual([])
  })
})
