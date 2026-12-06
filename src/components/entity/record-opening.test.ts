import { describe, expect, it } from 'vitest'
import { openingFor, ownScreenHref, recordLinkHref, screenTypeOf, type ScreenType } from '@/components/entity/record-opening'

// ADR-0029 madde 2: the source screen's type decides how a record opens, beside it or as the page.
describe('openingFor (ADR-0029 madde 2 tablosu)', () => {
  const table: [ScreenType, string, string][] = [
    ['kuyruk', 'bolme', 'sayfa'],
    ['rehber', 'bolme', 'sayfa'],
    ['sira', 'yan-kap', 'sayfa'],
    ['takvim', 'onizleme', 'sayfa'],
    ['gelen-kutusu', 'onizleme', 'sayfa'],
    ['liste', 'sayfa', 'sayfa'],
    ['ayarlar', 'sayfa', 'sayfa'],
  ]
  it.each(table)('%s: yan yana eşiğinde %s, eşik altında %s', (screen, wide, narrow) => {
    expect(openingFor(screen, true)).toBe(wide)
    expect(openingFor(screen, false)).toBe(narrow)
  })
})

describe('screenTypeOf', () => {
  it('names the type of every portal screen, its record pages included', () => {
    const cases: [string, ScreenType][] = [
      ['/management/approvals', 'kuyruk'],
      ['/people', 'rehber'], ['/people/p1', 'rehber'],
      ['/points', 'sira'],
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

  // Bilet 03: the Görevlendirme sırası holds a person beside the list (wide) or as the page under it (narrow).
  it('opens a person pressed in the Görevlendirme sırası in the same screen', () => {
    expect(recordLinkHref({ pathname: '/points', search: '' }, { kind: 'person', id: 'p1' })).toBe('/points?acik=person:p1')
    expect(recordLinkHref({ pathname: '/points', search: 'department=DUIM&acik=person:p0' }, { kind: 'person', id: 'p1' }, 'DUIM')).toBe('/points?department=DUIM&acik=person:p1')
  })

  // Not yet in a source-screen container: Onaylar's pane (bilet 05), a person elsewhere (bilet 04), an announcement.
  it('goes to the record address where the source screen cannot hold the record yet', () => {
    expect(recordLinkHref({ pathname: '/management/approvals', search: 'kayit=task:t9' }, { kind: 'exam', id: 'e1' })).toBe('/calendar/exams/e1')
    expect(recordLinkHref({ pathname: '/dashboard', search: '' }, { kind: 'person', id: 'p1' }, 'GMIM')).toBe('/people/p1?department=GMIM')
    expect(recordLinkHref({ pathname: '/dashboard', search: '' }, { kind: 'announcement', id: 'a1' })).toBe('/announcements/a1')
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
