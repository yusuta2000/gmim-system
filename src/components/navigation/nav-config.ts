import type { SessionUser } from '@/lib/auth/session-repository'
import { QUEUE_PATH } from '@/lib/record-links'

export type NavigationIcon =
  | 'inbox'
  | 'tasks'
  | 'points'
  | 'calendar'
  | 'announcements'
  | 'people'
  | 'approvals'
  | 'import'
  | 'categories'
  | 'periods'
  | 'absence'
  | 'reports'
  | 'more'

export type NavigationItem = {
  id: NavigationIcon
  label: string
  href: string
  icon: NavigationIcon
}

type Destination = NavigationItem & { phoneLabel?: string; managerOnly?: boolean }

// Canvas order (desktop sidebar): Gelen kutusu, Görevler, Onaylar, Takvim, Görevlendirme sırası, Duyurular, Personel.
// "Gelen kutusu" is the inbox screen (D1) at the home address /dashboard (spec invariant 7: addresses do not change).
const workItems: Destination[] = [
  { id: 'inbox', label: 'Gelen kutusu', phoneLabel: 'Gelen', href: '/dashboard', icon: 'inbox' },
  { id: 'tasks', label: 'Görevler', href: '/tasks', icon: 'tasks' },
  { id: 'approvals', label: 'Onaylar', href: QUEUE_PATH, icon: 'approvals', managerOnly: true },
  { id: 'calendar', label: 'Takvim', href: '/calendar', icon: 'calendar' },
  { id: 'points', label: 'Görevlendirme sırası', phoneLabel: 'Sıra', href: '/points', icon: 'points' },
  { id: 'announcements', label: 'Duyurular', href: '/announcements', icon: 'announcements' },
  { id: 'people', label: 'Personel', href: '/people', icon: 'people', managerOnly: true },
]

const managementItems: Destination[] = [
  { id: 'import', label: 'Veri Aktarımı', href: '/management/import', icon: 'import' },
  { id: 'categories', label: 'Puan Baremleri', href: '/management/categories', icon: 'categories' },
  { id: 'periods', label: 'Dönem Yönetimi', href: '/management/periods', icon: 'periods' },
  { id: 'absence', label: 'Yurtdışı Telafisi', href: '/management/absence', icon: 'absence' },
  { id: 'reports', label: 'Raporlar', href: '/management/reports', icon: 'reports' },
]

const moreTab: NavigationItem = { id: 'more', label: 'Diğer', href: '/more', icon: 'more' }

const userTabs: NavigationIcon[] = ['inbox', 'tasks', 'calendar', 'points', 'announcements']
const managerTabs: NavigationIcon[] = ['inbox', 'approvals', 'calendar', 'tasks']

export function isManager(user: SessionUser): boolean {
  return user.role === 'admin' || user.role === 'baskan' || user.role === 'dekan'
}

const plain = ({ id, label, href, icon }: Destination): NavigationItem => ({ id, label, href, icon })

function work(user: SessionUser): Destination[] {
  return isManager(user) ? workItems : workItems.filter((item) => !item.managerOnly)
}

export type NavigationSection = { label: string | null; items: NavigationItem[] }

export function getSidebarSections(user: SessionUser): NavigationSection[] {
  const sections: NavigationSection[] = [{ label: null, items: work(user).map(plain) }]
  if (isManager(user)) sections.push({ label: 'Yönetim', items: managementItems.map(plain) })
  return sections
}

// Every destination the person may open, in sidebar order.
export function getNavigationItems(user: SessionUser): NavigationItem[] {
  return getSidebarSections(user).flatMap((section) => section.items)
}

export function getPhoneTabs(user: SessionUser): NavigationItem[] {
  const ids = isManager(user) ? managerTabs : userTabs
  const tabs = ids.map((id) => work(user).find((item) => item.id === id)!)
    .map((item) => ({ ...plain(item), label: item.phoneLabel ?? item.label }))
  return isManager(user) ? [...tabs, moreTab] : tabs
}

// The "Diğer" page: what a manager's tab bar leaves out, in sidebar order. A user has five tabs and no such page.
export function getMoreItems(user: SessionUser): NavigationItem[] {
  if (!isManager(user)) return []
  const tabs = new Set(getPhoneTabs(user).map((tab) => tab.href))
  return getNavigationItems(user).filter((item) => !tabs.has(item.href))
}

// The place a page belongs to in the navigation. A person's record (ADR-0028) is Personel's for a manager; an Ar.Gör has
// no Personel and reaches people from the Görevlendirme sırası, so there it belongs to that item.
export function navigationPath(pathname: string, user: SessionUser): string {
  return !isManager(user) && /^\/people\/[^/]+$/.test(pathname) ? '/points' : pathname
}

export function isCurrentPath(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`)
}

export function roleLabel(role: SessionUser['role']): string {
  if (role === 'admin') return 'Temsilci'
  if (role === 'baskan') return 'Bölüm Başkanı'
  if (role === 'dekan') return 'Dekan'
  return 'Araştırma Görevlisi'
}

export function departmentName(department: SessionUser['department']): string {
  return department === 'DUIM' ? 'DUİM' : 'GMİM'
}
