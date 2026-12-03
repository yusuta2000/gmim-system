import type { NotificationItem } from '@/features/notifications/types'

const DAY = 24 * 60 * 60 * 1000
const istanbulDay = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' })

// The server writes titles in Title Case ("Görev Kabul Edildi"); the list shows sentence case. A word with no lowercase
// letter is a code ("GMİM", "GMI 211") and stays as written.
export function sentenceCase(title: string): string {
  return title
    .split(' ')
    .map((word, index) => {
      if (index === 0 || word.toLocaleUpperCase('tr') === word) return word
      return word.toLocaleLowerCase('tr')
    })
    .join(' ')
}

export type NotificationGroup = { label: 'Bugün' | 'Bu hafta' | 'Daha önce'; items: NotificationItem[] }

// ADR-0016 madde 6: unread ones and the last 30 days are shown; older read ones are hidden, not deleted. "Bugün" is the
// Istanbul calendar day, "Bu hafta" the seven days before it.
export function groupNotifications(items: NotificationItem[], now: Date = new Date()): NotificationGroup[] {
  const today = istanbulDay.format(now)
  const groups: NotificationGroup[] = [
    { label: 'Bugün', items: [] },
    { label: 'Bu hafta', items: [] },
    { label: 'Daha önce', items: [] },
  ]
  for (const item of items) {
    const created = new Date(item.createdAt)
    const age = now.getTime() - created.getTime()
    if (item.isRead && age > 30 * DAY) continue
    const group = istanbulDay.format(created) === today ? 0 : age <= 7 * DAY ? 1 : 2
    groups[group].items.push(item)
  }
  return groups.filter((group) => group.items.length > 0)
}
