import { peekHref } from '@/components/entity/peek-address'
import { recordHref, type RecordDepartment, type RecordKind } from '@/lib/record-links'

// ADR-0029: a record opens in the screen it was opened from. This file is the rule as data: which type each screen
// is, how a record opens there (madde 2), the address of a record link (madde 1, 6) and the way back with no source
// (madde 4). The navigation session (record-navigation-context) and the record containers read it; screens do not.

export type ScreenType = 'kuyruk' | 'rehber' | 'sira' | 'takvim' | 'gelen-kutusu' | 'liste' | 'ayarlar'
// bolme: the screen's right pane · yan-kap: beside the list, the list narrows · onizleme: today's preview container
// (madde 9) · sayfa: the whole page under the source screen's menu, "‹ kaynak".
export type Opening = 'bolme' | 'yan-kap' | 'onizleme' | 'sayfa'

const screens: [RegExp, ScreenType][] = [
  [/^\/management\/approvals$/, 'kuyruk'],
  [/^\/people(\/|$)/, 'rehber'],
  [/^\/points$/, 'sira'],
  [/^\/calendar(\/|$)/, 'takvim'],
  [/^\/dashboard$/, 'gelen-kutusu'],
  [/^\/(tasks|announcements)(\/|$)/, 'liste'],
]

export function screenTypeOf(pathname: string): ScreenType {
  return screens.find(([path]) => path.test(pathname))?.[1] ?? 'ayarlar'
}

// Madde 2 tablosu. `wide` is the side-by-side threshold (ADR-0024 madde 1 and 8: ≥1280 px and a fine pointer).
const table: Record<ScreenType, Opening> = {
  kuyruk: 'bolme',
  rehber: 'bolme',
  sira: 'yan-kap',
  takvim: 'onizleme',
  'gelen-kutusu': 'onizleme',
  liste: 'sayfa',
  ayarlar: 'sayfa',
}

export function openingFor(screen: ScreenType, wide: boolean): Opening {
  return wide ? table[screen] : 'sayfa'
}

type Source = { pathname: string; search: string }

// The address of a record link pressed on `source`: the same screen with the record open in it (`acik`). Still going to
// the record's own address: an announcement; a task or an exam pressed in Onaylar (bilet 05); a person pressed in
// Personel, where the person is the screen's own selection (its path, ADR-0028), and in the Görevlendirme sırası (bilet
// 03). `department` is passed for dekan only, as for recordHref.
export function recordLinkHref(source: Source, record: { kind: RecordKind; id: string }, department?: RecordDepartment): string {
  const { kind, id } = record
  const screen = screenTypeOf(source.pathname)
  const held = kind === 'person' ? screen !== 'rehber' && screen !== 'sira' : screen !== 'kuyruk'
  if (kind === 'announcement' || !held) return recordHref(kind, id, department)
  const params = new URLSearchParams(source.search)
  if (department && !params.has('department')) params.set('department', department)
  return peekHref(source.pathname, params.toString(), { kind, id })
}

const ownScreen: Record<RecordKind, string> = { task: '/tasks', exam: '/calendar', announcement: '/announcements', person: '/people' }

// Madde 4: with no source, a record's way back is its own screen. A person belongs to Personel for a manager and to
// the Görevlendirme sırası for an Ar.Gör.
export function ownScreenHref(kind: RecordKind, role: string, department?: RecordDepartment): string {
  const path = kind === 'person' && role === 'user' ? '/points' : ownScreen[kind]
  return department ? `${path}?department=${department}` : path
}
