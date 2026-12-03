import { describe, expect, it } from 'vitest'
import { groupNotifications, sentenceCase } from '@/components/app-shell/notification-list'
import type { NotificationItem } from '@/features/notifications/types'

describe('sentenceCase', () => {
  it.each([
    ['Görev Kabul Edildi', 'Görev kabul edildi'],
    ['Yeni Görev Atandı', 'Yeni görev atandı'],
    ['Şifreniz Sıfırlandı', 'Şifreniz sıfırlandı'],
    ['GMİM Duyurusu Yayında', 'GMİM duyurusu yayında'],
    ['GMI 211 Sınavı İçin Gözetmen', 'GMI 211 sınavı için gözetmen'],
    ['Görev onaylandı', 'Görev onaylandı'],
  ])('%s → %s', (input, output) => {
    expect(sentenceCase(input)).toBe(output)
  })
})

describe('groupNotifications', () => {
  // 3 Aralık 2026, 15:00 Istanbul time.
  const now = new Date('2026-12-03T12:00:00.000Z')
  const note = (id: string, createdAt: string, isRead = true): NotificationItem =>
    ({ id, title: 't', message: 'm', type: 'info', isRead, relatedId: null, createdAt }) as NotificationItem

  it('puts today, the last seven days and older into three groups, in that order', () => {
    const groups = groupNotifications([
      note('today', '2026-12-03T06:00:00.000Z'),
      note('yesterday', '2026-12-02T20:00:00.000Z'),
      note('six-days', '2026-11-27T12:00:00.000Z'),
      note('twenty-days', '2026-11-13T12:00:00.000Z'),
    ], now)
    expect(groups.map((g) => [g.label, g.items.map((i) => i.id)])).toEqual([
      ['Bugün', ['today']],
      ['Bu hafta', ['yesterday', 'six-days']],
      ['Daha önce', ['twenty-days']],
    ])
  })

  it('takes the day in Istanbul time: 22:30 UTC on the 2nd is already the 3rd', () => {
    const groups = groupNotifications([note('late', '2026-12-02T22:30:00.000Z')], now)
    expect(groups.map((g) => g.label)).toEqual(['Bugün'])
  })

  it('hides read notifications older than 30 days but keeps unread ones', () => {
    const groups = groupNotifications([
      note('old-read', '2026-07-10T12:00:00.000Z'),
      note('old-unread', '2026-07-11T12:00:00.000Z', false),
      note('29-days', '2026-11-04T12:00:00.000Z'),
    ], now)
    expect(groups).toEqual([{ label: 'Daha önce', items: [expect.objectContaining({ id: 'old-unread' }), expect.objectContaining({ id: '29-days' })] }])
  })

  it('returns no groups when everything is hidden', () => {
    expect(groupNotifications([note('old', '2026-07-10T12:00:00.000Z')], now)).toEqual([])
  })
})
