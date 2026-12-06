import { OPEN_RECORD_PARAM, type RecordKind } from '@/lib/record-links'

// The record open in a screen lives in the address as `?acik=<kind>:<id>` (ADR-0029 madde 6; `?peek=` before it), so
// back, forward, reload and a copied link all land on the same screen and record. Announcements are never open in a screen.
export type OpenRecordKind = Extract<RecordKind, 'task' | 'exam' | 'person'>
export type OpenRecord = { kind: OpenRecordKind; id: string }

const kinds: readonly string[] = ['task', 'exam', 'person'] satisfies OpenRecordKind[]
const QUEUE_RECORD = /^task:[A-Za-z0-9_-]+$/

export function isOpenRecordKind(kind: RecordKind): kind is OpenRecordKind {
  return kinds.includes(kind)
}

// Record ids are cuid-like or seed ids ("demo-gmim-8"): letters, digits, "-" and "_". Anything else ("..", "/") could
// change the request path the id is put into, so it opens nothing.
export function parseOpenRecord(value: string | null): OpenRecord | null {
  const match = value?.match(/^([a-z]+):([A-Za-z0-9_-]+)$/)
  if (!match || !kinds.includes(match[1])) return null
  return { kind: match[1] as OpenRecordKind, id: match[2] }
}

// The record open in the screen at `search`, or null.
export function openRecordOf(search: string): OpenRecord | null {
  return parseOpenRecord(new URLSearchParams(search).get(OPEN_RECORD_PARAM))
}

// The current page with the open record set (or removed, for null); every other parameter, ?department= and the
// screen's own selection included, stays. An old `peek` goes. The screen's selection (`kayit=task:<id>`) and the open
// record are written raw, the same spelling the queue writes.
export function openRecordHref(pathname: string, search: string, record: OpenRecord | null): string {
  const params = new URLSearchParams(search)
  params.delete('peek')
  params.delete(OPEN_RECORD_PARAM)
  const selected = QUEUE_RECORD.test(params.get('kayit') ?? '') ? params.get('kayit') : null
  if (selected) params.delete('kayit')
  const query = [
    params.toString(),
    selected && `kayit=${selected}`,
    record && `${OPEN_RECORD_PARAM}=${record.kind}:${encodeURIComponent(record.id)}`,
  ].filter(Boolean).join('&')
  return query ? `${pathname}?${query}` : pathname
}
