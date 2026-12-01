import { describe, expect, it } from 'vitest'
import { formatDateTime, formatDay, formatMonth, formatPoints, formatTimeSlot, formatWeekdayShort, formatWeekRange, istanbulDay, roleLabel, statusLabel, taskOrigin } from '@/lib/format'

describe('format', () => {
  it('formats a date-only exam day without shifting it', () => {
    // Brief §4 demo exam: 11 Ara 2026 Cum. Stored as midnight UTC; the day must not move in any zone.
    expect(formatDay('2026-12-11T00:00:00Z', 'long')).toBe('11 Aralık 2026 Cuma')
    expect(formatDay('2026-12-11T00:00:00Z', 'short')).toBe('11 Ara')
  })
  it('formats a late-evening timestamp in Istanbul time', () => {
    // 21:30 UTC is 00:30 the next day in Istanbul (UTC+3); the server itself runs in UTC.
    expect(formatDateTime('2026-12-11T21:30:00Z', 'short')).toBe('12 Ara 00:30')
    expect(formatDateTime('2026-12-11T21:30:00Z', 'long')).toBe('12 Aralık 2026 Cumartesi 00:30')
  })

  it('says how long ago a moment was, then falls back to the short date', () => {
    const now = new Date('2026-12-12T10:00:00Z')
    expect(formatDateTime('2026-12-12T09:59:40Z', 'relative', now)).toBe('az önce')
    expect(formatDateTime('2026-12-12T09:55:00Z', 'relative', now)).toBe('5 dakika önce')
    expect(formatDateTime('2026-12-12T07:00:00Z', 'relative', now)).toBe('3 saat önce')
    expect(formatDateTime('2026-12-10T10:00:00Z', 'relative', now)).toBe('2 gün önce')
    expect(formatDateTime('2026-11-27T10:00:00Z', 'relative', now)).toBe('27 Kas 13:00')
  })

  it('reads a moment a little in the future as just now (server clock ahead)', () => {
    const now = new Date('2026-12-12T10:00:00Z')
    expect(formatDateTime('2026-12-12T10:00:30Z', 'relative', now)).toBe('az önce')
  })
  it('labels the DUİM dekan as Dekan & Bölüm Bşk.', () => {
    expect(roleLabel('dekan', 'DUIM')).toBe('Dekan & Bölüm Bşk.')
    expect(roleLabel('dekan', 'GMIM')).toBe('Dekan')
    expect(roleLabel('admin', 'GMIM')).toBe('Temsilci')
    expect(roleLabel('baskan', 'DUIM')).toBe('Bölüm Başkanı')
    expect(roleLabel('user', 'GMIM')).toBe('Ar.Gör.')
  })

  it('writes points as "N puan"', () => {
    expect(formatPoints(5)).toBe('5 puan')
    expect(formatPoints(0)).toBe('0 puan')
  })

  it('uses one wording per status and perspective', () => {
    // Spec C4a "Durum eşlemesi" and canvas Satir.dc.html. Transitions (task-service.ts): a manager assigns -> assigned;
    // the person answers assigned -> approved (accept) or rejected (reject); a report -> pending; a reviewer decides
    // pending -> approved or rejected. So "Kabul ettiniz" / "Reddettiniz" are an assignment the person answered.
    const table: Array<[Parameters<typeof statusLabel>, string]> = [
      [['assigned', 'self'], 'Yanıtınızı bekliyor'],
      [['assigned', 'manager'], 'Yanıt bekliyor'],
      [['pending', 'self'], 'Onay bekliyor'],
      [['pending', 'manager'], 'Onay bekliyor'],
      [['approved', 'self', 'report'], 'Onaylandı'],
      [['approved', 'manager', 'report'], 'Onaylandı'],
      [['approved', 'self', 'assignment'], 'Kabul ettiniz'],
      [['approved', 'manager', 'assignment'], 'Onaylandı'],
      [['rejected', 'self', 'report'], 'Reddedildi'],
      [['rejected', 'manager', 'report'], 'Reddedildi'],
      [['rejected', 'self', 'assignment'], 'Reddettiniz'],
      [['rejected', 'manager', 'assignment'], 'Reddedildi'],
      [['completed', 'self'], 'Tamamlandı'],
      [['completed', 'manager'], 'Tamamlandı'],
    ]
    for (const [args, label] of table) expect(statusLabel(...args), args.join(' ')).toBe(label)
  })

  it('treats assigned and exam tasks as answered by the person, everything else as reported', () => {
    expect(taskOrigin('temsilci_assigned')).toBe('assignment')
    expect(taskOrigin('auto_assigned')).toBe('assignment')
    expect(taskOrigin('external')).toBe('report')
    expect(taskOrigin('import')).toBe('report')
    expect(taskOrigin('absence_compensation')).toBe('report')
  })

  it('writes a day as day, month and weekday for the focus card', () => {
    // Brief §9.4: the big value is "11 Aralık Cuma"; the year is not repeated on the inbox.
    expect(formatDay('2026-12-11T00:00:00.000Z', 'weekday')).toBe('11 Aralık Cuma')
    expect(formatDay('2026-12-08T00:00:00.000Z', 'weekday')).toBe('8 Aralık Salı')
  })

  it('writes an exam time slot as a range in words', () => {
    expect(formatTimeSlot('17:30-19:30')).toBe('17:30 ile 19:30 arası')
    expect(formatTimeSlot('09.30 – 11.30')).toBe('09.30 ile 11.30 arası')
    // Anything else is shown as written.
    expect(formatTimeSlot('Öğleden sonra')).toBe('Öğleden sonra')
  })

  it('names a month and a week for the calendar header', () => {
    // Canvas AyIzgara: "Aralık 2026", weekday heads "Pzt" to "Paz", a week "7 ile 13 Aralık 2026".
    expect(formatMonth(2026, 12)).toBe('Aralık 2026')
    expect(formatMonth(2027, 1)).toBe('Ocak 2027')
    expect(formatWeekdayShort('2026-12-07')).toBe('Pzt')
    expect(formatWeekdayShort('2026-12-13')).toBe('Paz')
    expect(formatWeekRange('2026-12-07', '2026-12-13')).toBe('7 ile 13 Aralık 2026')
    expect(formatWeekRange('2026-11-30', '2026-12-06')).toBe('30 Kasım ile 6 Aralık 2026')
  })

  it("gives today's day in Istanbul, not in UTC", () => {
    // 21:30 UTC on 30 November is 00:30 on 1 December in Istanbul (UTC+3).
    expect(istanbulDay(new Date('2026-11-30T21:30:00Z'))).toBe('2026-12-01')
    expect(istanbulDay(new Date('2026-11-30T20:30:00Z'))).toBe('2026-11-30')
  })
})
