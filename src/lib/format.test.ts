import { describe, expect, it } from 'vitest'
import { formatDateTime, formatDay, formatMissing, nameWithGenitive, formatMomentDay, formatMonth, formatPoints, formatTimeSlot, formatWeekdayShort, formatWeekRange, istanbulDay, numberWithCase, roleLabel, statusLabel, taskOrigin } from '@/lib/format'

describe('format', () => {
  it('formats a date-only exam day without shifting it', () => {
    // Brief §4 demo exam: 11 Ara 2026 Cum. Stored as midnight UTC; the day must not move in any zone.
    expect(formatDay('2026-12-11T00:00:00Z', 'long')).toBe('11 Aralık 2026 Cuma')
    expect(formatDay('2026-12-11T00:00:00Z', 'short')).toBe('11 Ara')
    expect(formatDay('2026-12-11T00:00:00Z', 'list')).toBe('11 Ara 2026')
    expect(formatDay('2026-12-11T00:00:00Z', 'spoken')).toBe('11 Aralık 2026')
    expect(formatDay('2026-12-07T00:00:00Z', 'dayMonth')).toBe('7 Aralık')
    expect(formatDay('2026-12-08T00:00:00Z', 'dayMonth')).toBe('8 Aralık')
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

  it('writes an exam time slot with U+2013 en dash by default and keeps spoken words separate', () => {
    expect(formatTimeSlot('17:30-19:30')).toBe('17:30\u201319:30')
    expect(formatTimeSlot('10:00 - 12:00')).toBe('10:00\u201312:00')
    expect(formatTimeSlot('09.30 – 11.30')).toBe('09.30\u201311.30')
    // Missing end time returns only the start time without trailing separator.
    expect(formatTimeSlot('09:30')).toBe('09:30')
    expect(formatTimeSlot('09:30-')).toBe('09:30')
    expect(formatTimeSlot('09:30 - ')).toBe('09:30')
    // Spoken form stays unchanged for prose / screen-reader contexts.
    expect(formatTimeSlot('17:30-19:30', 'spoken')).toBe('17:30 ile 19:30 arası')
    expect(formatTimeSlot('09.30 – 11.30', 'spoken')).toBe('09.30 ile 11.30 arası')
    expect(formatTimeSlot('09:30', 'spoken')).toBe('09:30')
    // Anything else is shown as written.
    expect(formatTimeSlot('Öğleden sonra')).toBe('Öğleden sonra')
    expect(formatTimeSlot('Öğleden sonra', 'spoken')).toBe('Öğleden sonra')
  })

  it('writes missing supervisor counts as "{n} eksik"', () => {
    expect(formatMissing(1)).toBe('1 eksik')
    expect(formatMissing(3)).toBe('3 eksik')
    expect(formatMissing(0)).toBe('')
    expect(formatMissing(-2)).toBe('')
  })

  it('adds the Turkish from/to ending a number takes when read aloud', () => {
    // "sıranız 3'ten 9'a çıkar" (canvas T 02): the ending follows the last spoken word (üç, dokuz).
    expect(numberWithCase(3, 'from')).toBe("3'ten")
    expect(numberWithCase(9, 'to')).toBe("9'a")
    expect([1, 2, 6, 10, 12, 15, 40, 60, 100, 0].map((n) => numberWithCase(n, 'from'))).toEqual(["1'den", "2'den", "6'dan", "10'dan", "12'den", "15'ten", "40'tan", "60'tan", "100'den", "0'dan"])
    expect([1, 2, 6, 10, 12, 15, 40, 60, 100, 0].map((n) => numberWithCase(n, 'to'))).toEqual(["1'e", "2'ye", "6'ya", "10'a", "12'ye", "15'e", "40'a", "60'a", "100'e", "0'a"])
  })

  it('writes a person\'s name in the possessive, as in "Burak\'ın bildirimi"', () => {
    expect(['Burak', 'Ayşe Yıldırım', 'Elif Şahin', 'Can ÖZTÜRK', 'Selin Korkmaz', 'Emre Aydın', 'Mehmet KAPLAN', 'Duygu', 'Ümmü Bülbül', 'Ece'].map(nameWithGenitive))
      .toEqual(["Burak'ın", "Ayşe Yıldırım'ın", "Elif Şahin'in", "Can ÖZTÜRK'ün", "Selin Korkmaz'ın", "Emre Aydın'ın", "Mehmet KAPLAN'ın", "Duygu'nun", "Ümmü Bülbül'ün", "Ece'nin"])
  })

  it('names a month and a week for the calendar header (ADR-0043)', () => {
    // ADR-0043 madde 4: same month "7–13 Aralık 2026", cross-month "30 Kasım – 6 Aralık 2026", cross-year "28 Aralık 2026 – 3 Ocak 2027".
    expect(formatMonth(2026, 12)).toBe('Aralık 2026')
    expect(formatMonth(2027, 1)).toBe('Ocak 2027')
    expect(formatWeekdayShort('2026-12-07')).toBe('Pzt')
    expect(formatWeekdayShort('2026-12-13')).toBe('Paz')
    expect(formatWeekRange('2026-12-07', '2026-12-13')).toBe('7\u201313 Aralık 2026')
    expect(formatWeekRange('2026-11-30', '2026-12-06')).toBe('30 Kasım \u2013 6 Aralık 2026')
    expect(formatWeekRange('2026-12-28', '2027-01-03')).toBe('28 Aralık 2026 \u2013 3 Ocak 2027')
    expect(formatWeekRange('2026-12-07', '2027-01-03')).toBe('7 Aralık 2026 \u2013 3 Ocak 2027')
    expect(formatWeekRange('2026-12-07', '2027-12-13')).toBe('7 Aralık 2026 \u2013 13 Aralık 2027')
    // Spoken outputs remain intact.
    expect(formatWeekRange('2026-12-07', '2026-12-13', 'spoken')).toBe('7 ile 13 Aralık 2026')
    expect(formatWeekRange('2026-11-30', '2026-12-06', 'spoken')).toBe('30 Kasım ile 6 Aralık 2026')
    expect(formatWeekRange('2026-12-28', '2027-01-03', 'spoken')).toBe('28 Aralık 2026 ile 3 Ocak 2027')
  })

  it("gives today's day in Istanbul, not in UTC", () => {
    // 21:30 UTC on 30 November is 00:30 on 1 December in Istanbul (UTC+3).
    expect(istanbulDay(new Date('2026-11-30T21:30:00Z'))).toBe('2026-12-01')
    expect(istanbulDay(new Date('2026-11-30T20:30:00Z'))).toBe('2026-11-30')
  })
})

describe('formatMomentDay', () => {
  it('reads the day in Istanbul time, so a late evening moment is the next day', () => {
    expect(formatMomentDay('2026-12-11T21:30:00Z', 'short')).toBe('12 Ara')
    expect(formatMomentDay('2026-11-30T09:00:00Z', 'long')).toBe('30 Kasım 2026 Pazartesi')
  })
  it("gives a name its possessive ending by its last vowel (Ayşe Yıldırım'ın, Ayşe'nin)", () => {
    expect(nameWithGenitive('Ayşe Yıldırım')).toBe("Ayşe Yıldırım'ın")
    expect(nameWithGenitive('Ayşe')).toBe("Ayşe'nin")
    expect(nameWithGenitive('Emre Aydın')).toBe("Emre Aydın'ın")
    expect(nameWithGenitive('Elif Şahin')).toBe("Elif Şahin'in")
    expect(nameWithGenitive('Can Öztürk')).toBe("Can Öztürk'ün")
    expect(nameWithGenitive('Mert Okutucu')).toBe("Mert Okutucu'nun")
    expect(nameWithGenitive('Sinan Koç')).toBe("Sinan Koç'un")
    expect(nameWithGenitive('ZEYNEP ARSLAN')).toBe("ZEYNEP ARSLAN'ın")
  })
})
