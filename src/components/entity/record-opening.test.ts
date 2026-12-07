import { describe, expect, it } from 'vitest'
import { stackStartOf, openingFor, ownRecordHref, ownScreenHref, recordLinkHref, screenTypeOf, type ScreenType } from '@/components/entity/record-opening'

// ADR-0029 madde 2: the source screen's type decides how a record opens, beside it or as the page.
describe('openingFor (ADR-0029 madde 2 tablosu)', () => {
  const table: [ScreenType, string, string][] = [
    ['kuyruk', 'bolme', 'sayfa'],
    ['rehber', 'bolme', 'sayfa'],
    ['sira', 'bolme', 'sayfa'],
    ['takvim', 'sayfa', 'sayfa'],
    ['gelen-kutusu', 'onizleme', 'sayfa'],
    ['liste', 'onizleme', 'sayfa'],
    ['ayarlar', 'sayfa', 'sayfa'],
  ]
  it.each(table)('%s: yan yana eşiğinde %s, eşik altında %s', (screen, wide, narrow) => {
    expect(openingFor(screen, true)).toBe(wide)
    expect(openingFor(screen, false)).toBe(narrow)
  })

  // Before the window is measured: known only where both sides of the threshold agree.
  it('is null while the threshold is unknown, unless the screen opens the same way on both sides', () => {
    expect(openingFor('kuyruk', null)).toBeNull()
    expect(openingFor('takvim', null)).toBe('sayfa')
    expect(openingFor('liste', null)).toBeNull()
    expect(openingFor('ayarlar', null)).toBe('sayfa')
  })
})

// Madde 3: Onaylar, Personel and the Sıra start the stack at their selection (E3.5 bilet 13); the preview and the list
// pages at the record open over their list.
describe('stackStartOf', () => {
  it('names where each screen type starts its stack', () => {
    const types: ScreenType[] = ['kuyruk', 'rehber', 'sira', 'takvim', 'gelen-kutusu', 'liste', 'ayarlar']
    expect(types.map(stackStartOf)).toEqual(['selection', 'selection', 'selection', 'record', 'record', 'record', null])
  })
})

describe('screenTypeOf', () => {
  it('names the type of every portal screen, its record pages included', () => {
    const cases: [string, ScreenType][] = [
      ['/management/approvals', 'kuyruk'],
      ['/people', 'rehber'], ['/people/p1', 'rehber'],
      ['/points', 'sira'], ['/points/p1', 'sira'],
      ['/calendar', 'takvim'], ['/calendar/exams/e1', 'takvim'],
      ['/dashboard', 'gelen-kutusu'],
      ['/tasks', 'liste'], ['/tasks/t1', 'liste'], ['/announcements', 'liste'], ['/announcements/a1', 'liste'],
      ['/account', 'ayarlar'], ['/more', 'ayarlar'], ['/management/categories', 'ayarlar'], ['/management/reports', 'ayarlar'],
    ]
    for (const [path, type] of cases) expect(screenTypeOf(path), path).toBe(type)
  })
})

// ADR-0029 madde 1 and 6: the record opens in the screen it was opened from; the screen's own address stays and the
// open record rides in `acik`.
describe('recordLinkHref', () => {
  it('opens a task or an exam in the current screen, keeping its selection and filters', () => {
    expect(recordLinkHref({ pathname: '/dashboard', search: '' }, { kind: 'exam', id: 'e1' })).toBe('/dashboard?acik=exam:e1')
    expect(recordLinkHref({ pathname: '/calendar', search: 'date=2026-12-16&view=month' }, { kind: 'exam', id: 'e1' }))
      .toBe('/calendar?date=2026-12-16&view=month&acik=exam:e1')
    expect(recordLinkHref({ pathname: '/tasks/t1', search: '' }, { kind: 'exam', id: 'e1' })).toBe('/tasks/t1?acik=exam:e1')
    expect(recordLinkHref({ pathname: '/account', search: '' }, { kind: 'task', id: 't1' })).toBe('/account?acik=task:t1')
  })

  it('replaces the record already open there', () => {
    expect(recordLinkHref({ pathname: '/calendar', search: 'acik=exam:e1&date=2026-12-16' }, { kind: 'task', id: 't2' }))
      .toBe('/calendar?date=2026-12-16&acik=task:t2')
  })

  it("carries the dekan's department when the address does not have it yet", () => {
    expect(recordLinkHref({ pathname: '/dashboard', search: '' }, { kind: 'exam', id: 'e1' }, 'DUIM')).toBe('/dashboard?department=DUIM&acik=exam:e1')
    expect(recordLinkHref({ pathname: '/dashboard', search: 'department=DUIM' }, { kind: 'exam', id: 'e1' }, 'DUIM')).toBe('/dashboard?department=DUIM&acik=exam:e1')
  })

  // Bilet 04: a person opens in the screen it is pressed on, Onaylar's pane included, its notification kept.
  it('opens a person in the current screen', () => {
    expect(recordLinkHref({ pathname: '/dashboard', search: '' }, { kind: 'person', id: 'p1' }, 'GMIM')).toBe('/dashboard?department=GMIM&acik=person:p1')
    expect(recordLinkHref({ pathname: '/management/approvals', search: 'kayit=task:t9' }, { kind: 'person', id: 'p1' })).toBe('/management/approvals?kayit=task:t9&acik=person:p1')
    expect(recordLinkHref({ pathname: '/tasks/t1', search: '' }, { kind: 'person', id: 'p1' })).toBe('/tasks/t1?acik=person:p1')
    expect(recordLinkHref({ pathname: '/calendar', search: 'acik=exam:e1' }, { kind: 'person', id: 'p1' })).toBe('/calendar?acik=person:p1')
  })

  // Bilet 13: the Sıra's person is its own selection, the address path (as Personel's); a record opened over the person
  // is a step in `acik`, and the selected person pressed inside a step is the bottom of the stack.
  it("selects a person pressed in the Görevlendirme sırası; over the selection a record is a step", () => {
    expect(recordLinkHref({ pathname: '/points', search: '' }, { kind: 'person', id: 'p1' })).toBe('/points/p1')
    expect(recordLinkHref({ pathname: '/points', search: 'department=DUIM' }, { kind: 'person', id: 'p1' }, 'DUIM')).toBe('/points/p1?department=DUIM')
    expect(recordLinkHref({ pathname: '/points/p0', search: '' }, { kind: 'person', id: 'p1' })).toBe('/points/p0?acik=person:p1')
    expect(recordLinkHref({ pathname: '/points/p0', search: 'department=DUIM' }, { kind: 'task', id: 't1' }, 'DUIM')).toBe('/points/p0?department=DUIM&acik=task:t1')
    expect(recordLinkHref({ pathname: '/points/p0', search: 'acik=task:t1' }, { kind: 'person', id: 'p0' })).toBe('/points/p0')
  })

  // Madde 2: Görevler opens its own task as the whole page, at the task's own address; the list's filters ride along so
  // the list under it stays as it was (G18). Inside a record open there (a step) a task is a step like anywhere.
  it("opens a task pressed in Görevler at the task's own address, the list's filters kept", () => {
    expect(recordLinkHref({ pathname: '/tasks', search: '' }, { kind: 'task', id: 't1' })).toBe('/tasks/t1')
    expect(recordLinkHref({ pathname: '/tasks', search: 'status=pending&search=staj' }, { kind: 'task', id: 't1' })).toBe('/tasks/t1?status=pending&search=staj')
    expect(recordLinkHref({ pathname: '/tasks/t1', search: 'status=pending' }, { kind: 'task', id: 't2' }, 'DUIM')).toBe('/tasks/t2?status=pending&department=DUIM')
    expect(recordLinkHref({ pathname: '/tasks', search: 'acik=person:p1' }, { kind: 'task', id: 't1' })).toBe('/tasks?acik=task:t1')
  })

  // An announcement has no container in another screen yet.
  it('goes to the record address where the source screen does not hold the record', () => {
    expect(recordLinkHref({ pathname: '/dashboard', search: '' }, { kind: 'announcement', id: 'a1' })).toBe('/announcements/a1')
  })

  // Bilet 05 (madde 3): Onaylar's and Personel's pane hold every record pressed in them, a step over the selection.
  it("opens a task or an exam in Onaylar's pane, its notification kept (G15, G16)", () => {
    expect(recordLinkHref({ pathname: '/management/approvals', search: 'kayit=task:t9' }, { kind: 'exam', id: 'e1' })).toBe('/management/approvals?kayit=task:t9&acik=exam:e1')
    expect(recordLinkHref({ pathname: '/management/approvals', search: 'kayit=task:t9&acik=person:p1' }, { kind: 'task', id: 't3' })).toBe('/management/approvals?kayit=task:t9&acik=task:t3')
  })

  it("opens a task, an exam or another person in Personel's pane, the selected person kept (G34, G35)", () => {
    expect(recordLinkHref({ pathname: '/people/p2', search: '' }, { kind: 'task', id: 't1' })).toBe('/people/p2?acik=task:t1')
    expect(recordLinkHref({ pathname: '/people/p2', search: 'department=GMIM' }, { kind: 'exam', id: 'e1' }, 'GMIM')).toBe('/people/p2?department=GMIM&acik=exam:e1')
    expect(recordLinkHref({ pathname: '/people/p2', search: 'acik=task:t1' }, { kind: 'person', id: 'p1' }, 'GMIM')).toBe('/people/p2?department=GMIM&acik=person:p1')
  })

  // The screen's own selection pressed inside a step is the bottom of the stack, so it shortens the stack to it.
  it("is the screen's selection itself when the selected record is pressed", () => {
    expect(recordLinkHref({ pathname: '/people/p2', search: 'acik=task:t1' }, { kind: 'person', id: 'p2' })).toBe('/people/p2')
    expect(recordLinkHref({ pathname: '/people/p2', search: 'department=DUIM&acik=task:t1' }, { kind: 'person', id: 'p2' }, 'DUIM')).toBe('/people/p2?department=DUIM')
    expect(recordLinkHref({ pathname: '/management/approvals', search: 'kayit=task:t9&acik=person:p1' }, { kind: 'task', id: 't9' })).toBe('/management/approvals?kayit=task:t9')
  })
})

// ADR-0029 madde 4: opened with no source (mail, a new tab, a bookmark), a record's way back is its own screen.
describe('ownScreenHref', () => {
  it("is the record's own list, a person's by role", () => {
    expect(ownScreenHref('task', 'user')).toBe('/tasks')
    expect(ownScreenHref('exam', 'admin')).toBe('/calendar')
    expect(ownScreenHref('announcement', 'baskan')).toBe('/announcements')
    expect(ownScreenHref('person', 'admin')).toBe('/people')
    expect(ownScreenHref('person', 'baskan')).toBe('/people')
    expect(ownScreenHref('person', 'user')).toBe('/points')
  })

  it("keeps the dekan's department", () => {
    expect(ownScreenHref('person', 'dekan', 'DUIM')).toBe('/people?department=DUIM')
    expect(ownScreenHref('exam', 'dekan', 'GMIM')).toBe('/calendar?department=GMIM')
  })
})

// Madde 4 and 5: a record in its own screen ("Kendi ekranında aç", an address from nowhere). An Ar.Gör has no Personel:
// their own screen for a person is the Görevlendirme sırası with the person open in it, where the stack works (madde 3).
describe('ownRecordHref', () => {
  it("is the record's own address; an Ar.Gör's person is open in the Görevlendirme sırası", () => {
    expect(ownRecordHref('person', 'u-emre', 'admin')).toBe('/people/u-emre')
    expect(ownRecordHref('task', 't1', 'user')).toBe('/tasks/t1')
    expect(ownRecordHref('person', 'u-emre', 'user')).toBe('/points/u-emre')
    expect(ownRecordHref('person', 'u-emre', 'dekan', 'DUIM')).toBe('/people/u-emre?department=DUIM')
  })
})
