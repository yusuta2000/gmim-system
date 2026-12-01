import type { RecordKind } from '@/lib/record-links'

// The open Peek lives in the address as `?peek=<kind>:<id>` (spec C6), so back, forward, reload and a copied link all
// land on the same record. Announcements have no Peek: their link goes to the list (D8 gives them a page).
export type PeekKind = Extract<RecordKind, 'task' | 'exam' | 'person'>
export type Peek = { kind: PeekKind; id: string }

const kinds: readonly string[] = ['task', 'exam', 'person'] satisfies PeekKind[]

export function isPeekKind(kind: RecordKind): kind is PeekKind {
  return kinds.includes(kind)
}

// Record ids are cuid-like or seed ids ("demo-gmim-8"): letters, digits, "-" and "_". Anything else ("..", "/") could
// change the request path the id is put into, so it opens nothing.
export function parsePeek(value: string | null): Peek | null {
  const match = value?.match(/^([a-z]+):([A-Za-z0-9_-]+)$/)
  if (!match || !kinds.includes(match[1])) return null
  return { kind: match[1] as PeekKind, id: match[2] }
}

// The current page with `peek` set (or removed, for null); every other parameter, ?department= included, stays.
export function peekHref(pathname: string, search: string, peek: Peek | null): string {
  const params = new URLSearchParams(search)
  params.delete('peek')
  const rest = params.toString()
  const value = peek ? `peek=${peek.kind}:${encodeURIComponent(peek.id)}` : ''
  const query = [rest, value].filter(Boolean).join('&')
  return query ? `${pathname}?${query}` : pathname
}
