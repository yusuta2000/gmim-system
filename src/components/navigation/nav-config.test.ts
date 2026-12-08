import { describe, expect, it } from 'vitest'
import { getMoreItems, getNavigationItems, getPhoneTabs, getSidebarSections } from '@/components/navigation/nav-config'
import type { SessionUser } from '@/lib/auth/session-repository'

const user = (role: SessionUser['role'], department: SessionUser['department'] = 'GMIM'): SessionUser => ({
  id: `${role}-${department}`,
  role,
  department,
})

const managers = [
  ['admin', 'GMIM'], ['admin', 'DUIM'],
  ['baskan', 'GMIM'], ['baskan', 'DUIM'],
  ['dekan', 'GMIM'], ['dekan', 'DUIM'],
] as const

// Every address that exists today (spec §2 item 7); navigation may rename a label, never an address.
const managementHrefs = [
  '/people', '/management/approvals', '/management/import', '/management/categories',
  '/management/periods', '/management/absence', '/management/reports',
]

describe('phone tabs (ADR-0006 item 7)', () => {
  it.each(['GMIM', 'DUIM'] as const)('gives a user the phone tabs Gelen, Görevler, Takvim, Sıra, Duyurular (%s)', (department) => {
    const tabs = getPhoneTabs(user('user', department))
    expect(tabs.map((tab) => tab.label)).toEqual(['Gelen', 'Görevler', 'Takvim', 'Sıra', 'Duyurular'])
    expect(tabs.map((tab) => tab.href)).toEqual(['/dashboard', '/tasks', '/calendar', '/points', '/announcements'])
  })

  it.each(managers)('gives a manager the phone tabs Gelen, Onaylar, Takvim, Görevler, Diğer (%s %s)', (role, department) => {
    const u = user(role, department)
    const tabs = getPhoneTabs(u)
    expect(tabs.map((tab) => tab.label)).toEqual(['Gelen', 'Onaylar', 'Takvim', 'Görevler', 'Diğer'])
    expect(tabs.map((tab) => tab.href)).toEqual(['/dashboard', '/management/approvals', '/calendar', '/tasks', '/more'])
    expect(getMoreItems(u).map((item) => item.href)).toContain('/points')
  })
})

describe('role-aware navigation', () => {
  it.each(['GMIM', 'DUIM'] as const)('never gives a user a management href (%s)', (department) => {
    const u = user('user', department)
    const hrefs = [
      ...getNavigationItems(u), ...getPhoneTabs(u), ...getMoreItems(u),
      ...getSidebarSections(u).flatMap((section) => section.items),
    ].map((item) => item.href)

    for (const href of managementHrefs) expect(hrefs).not.toContain(href)
    expect(hrefs).not.toContain('/more')
    expect(getSidebarSections(u).map((section) => section.label)).toEqual([null])
  })

  it.each(managers)('makes every management item reachable from /more (%s %s)', (role, department) => {
    const u = user(role, department)
    const reachable = [...getPhoneTabs(u), ...getMoreItems(u)].map((item) => item.href)
    for (const item of getNavigationItems(u)) expect(reachable).toContain(item.href)
    for (const href of managementHrefs) expect(reachable).toContain(href)
    // Nothing the tab bar already shows is repeated on the page.
    const tabs = getPhoneTabs(u).map((tab) => tab.href)
    expect(getMoreItems(u).filter((item) => tabs.includes(item.href))).toEqual([])
  })

  it('orders the desktop sidebar as the canvas', () => {
    const sections = getSidebarSections(user('admin'))
    expect(sections.map((section) => section.label)).toEqual([null, 'Yönetim'])
    expect(sections[0].items.map((item) => item.label)).toEqual([
      'Gelen kutusu', 'Görevler', 'Onaylar', 'Takvim', 'Görevlendirme sırası', 'Duyurular', 'Personel',
    ])
    expect(sections[1].items.map((item) => item.label)).toEqual([
      'Veri Aktarımı', 'Puan Baremleri', 'Dönem Yönetimi', 'Yurtdışı Telafisi', 'Raporlar',
    ])
    expect(getSidebarSections(user('user'))[0].items.map((item) => item.label)).toEqual([
      'Gelen kutusu', 'Görevler', 'Takvim', 'Görevlendirme sırası', 'Duyurular',
    ])
  })

  it('keeps every existing address in the sidebar', () => {
    const hrefs = getSidebarSections(user('dekan')).flatMap((section) => section.items).map((item) => item.href)
    expect(hrefs.sort()).toEqual(['/announcements', '/calendar', '/dashboard', '/points', '/tasks', ...managementHrefs].sort())
  })
})
