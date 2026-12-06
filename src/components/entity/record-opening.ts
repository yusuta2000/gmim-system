import { openRecordHref } from '@/components/entity/open-record-address'
import { OPEN_RECORD_PARAM, personnelRecordId, QUEUE_PATH, recordHref, type RecordDepartment, type RecordKind } from '@/lib/record-links'

// ADR-0029: a record opens in the screen it was opened from. This file is the rule as data: which type each screen
// is, how a record opens there (madde 2), the address of a record link (madde 1, 6) and the way back with no source
// (madde 4). The navigation session (record-navigation-context) and the record containers read it; screens do not.

export type ScreenType = 'kuyruk' | 'rehber' | 'sira' | 'takvim' | 'gelen-kutusu' | 'liste' | 'ayarlar'
// bolme: the screen's right pane · yan-kap: beside the list, the list narrows · onizleme: today's preview container
// (madde 9; Görevler and Duyurular too until E4) · sayfa: the whole page under the source screen's menu, "‹ kaynak".
export type Opening = 'bolme' | 'yan-kap' | 'onizleme' | 'sayfa'

const screens: [RegExp, ScreenType][] = [
  [new RegExp(`^${QUEUE_PATH}$`), 'kuyruk'],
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
  liste: 'onizleme',
  ayarlar: 'sayfa',
}

// `wide` null: the window is not measured yet; the answer is known only where both sides agree.
export function openingFor(screen: ScreenType, wide: boolean): Opening
export function openingFor(screen: ScreenType, wide: boolean | null): Opening | null
export function openingFor(screen: ScreenType, wide: boolean | null): Opening | null {
  if (wide === null) return table[screen] === 'sayfa' ? 'sayfa' : null
  return wide ? table[screen] : 'sayfa'
}

// Madde 3: where a screen's stack of records starts. `selection`: at the screen's own selection (Onaylar's notification,
// Personel's person), so every record pressed in the screen is a step over it, in the screen's pane. `record`: at the
// record open over the screen's own list (Takvim's and Gelen kutusu's preview, the Sıra's side container, a list
// screen's record page), so only a record pressed inside it is a step; the list still moves the container to another
// record in place. null: the screen keeps no stack.
export type StackStart = 'selection' | 'record'

const stackStarts: Partial<Record<ScreenType, StackStart>> = {
  kuyruk: 'selection',
  rehber: 'selection',
  takvim: 'record',
  'gelen-kutusu': 'record',
  sira: 'record',
  liste: 'record',
}

export function stackStartOf(screen: ScreenType): StackStart | null {
  return stackStarts[screen] ?? null
}

type Source = { pathname: string; search: string }

// The address of a record link pressed on `source`: the same screen with the record open in it (`acik`). The screen's
// own selection pressed inside a record (Onaylar's notification, Personel's person) is the screen with nothing open over
// it, the bottom of the stack. Still going to its own address: an announcement. `department` is passed for dekan only,
// as for recordHref.
export function recordLinkHref(source: Source, record: { kind: RecordKind; id: string }, department?: RecordDepartment): string {
  const { kind, id } = record
  if (kind === 'announcement') return recordHref(kind, id, department)
  const params = new URLSearchParams(source.search)
  if (department && !params.has('department')) params.set('department', department)
  // Görevler opens its own task as the whole page (madde 2) at the task's address, the list's filters kept (G18).
  if (kind === 'task' && /^\/tasks(\/|$)/.test(source.pathname) && !params.has(OPEN_RECORD_PARAM)) {
    params.delete('peek')
    const query = params.toString()
    return `${recordHref(kind, id)}${query ? `?${query}` : ''}`
  }
  const selected = (kind === 'person' && personnelRecordId(source.pathname) === id) || (kind === 'task' && params.get('kayit') === `task:${id}`)
  return openRecordHref(source.pathname, params.toString(), selected ? null : { kind, id })
}

const ownScreen: Record<RecordKind, string> = { task: '/tasks', exam: '/calendar', announcement: '/announcements', person: '/people' }

// Madde 4: with no source, a record's way back is its own screen. A person belongs to Personel for a manager and to
// the Görevlendirme sırası for an Ar.Gör.
export function ownScreenHref(kind: RecordKind, role: string, department?: RecordDepartment): string {
  const path = kind === 'person' && role === 'user' ? '/points' : ownScreen[kind]
  return department ? `${path}?department=${department}` : path
}

// Madde 4 and 5: the record in its own screen ("Kendi ekranında aç", the address from nowhere). An Ar.Gör has no
// Personel: their person is open in the Görevlendirme sırası, a container that keeps the stack (madde 3).
export function ownRecordHref(kind: RecordKind, id: string, role: string, department?: RecordDepartment): string {
  if (kind === 'person' && role === 'user') return openRecordHref('/points', department ? `department=${department}` : '', { kind, id })
  return recordHref(kind, id, department)
}
