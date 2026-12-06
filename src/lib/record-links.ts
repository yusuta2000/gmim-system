// The one place that knows a record's address. Notifications, mail and entity links call this.
export type RecordKind = 'task' | 'exam' | 'person' | 'announcement'
export type RecordDepartment = 'GMIM' | 'DUIM'

export function asDepartment(value: string | null | undefined): RecordDepartment | undefined {
  return value === 'GMIM' || value === 'DUIM' ? value : undefined
}

// Every kind has a record page: <path>/<id>.
const recordPath: Record<RecordKind, string> = {
  task: '/tasks',
  exam: '/calendar/exams',
  // A person's one record address (ADR-0028): Personel's person page, for every reader.
  person: '/people',
  announcement: '/announcements',
}

// Pass `department` when the link must carry it: always for dekan inside the portal, and in mail (decision 16).
export function recordHref(kind: RecordKind, id: string, department?: RecordDepartment): string {
  const path = `${recordPath[kind]}/${encodeURIComponent(id)}`
  return department ? `${path}?department=${department}` : path
}

// The record a record address names (recordHref read back), or null for any other address.
export function recordOfHref(href: string): { kind: RecordKind; id: string } | null {
  const path = href.split('?')[0]
  for (const kind of Object.keys(recordPath) as RecordKind[]) {
    const id = path.startsWith(`${recordPath[kind]}/`) ? path.slice(recordPath[kind].length + 1) : ''
    if (RECORD_ID.test(id)) return { kind, id }
  }
  return null
}

export function personnelRecordHref(id: string, department?: RecordDepartment): string {
  const path = `/people/${encodeURIComponent(id)}`
  return department ? `${path}?department=${department}` : path
}

export function personnelRecordId(pathname: string): string | undefined {
  return /^\/people\/([A-Za-z0-9_-]+)$/.exec(pathname)?.[1]
}

const RECORD_ID = /^[A-Za-z0-9_-]+$/

// The record open in a screen rides in the screen's address under this name, `?acik=<kind>:<id>` (ADR-0029 madde 6);
// the screen's own selection (Onaylar `kayit=`, Personel's person path) stays apart.
export const OPEN_RECORD_PARAM = 'acik'

// Before ADR-0029 the open record was `?peek=task:<id>` / `?peek=exam:<id>`: the same screen with the record under the
// new name; in Onaylar, which never had a Peek, the selected notification (`kayit`, ADR-0024). null for every other
// address (a person's old preview goes to legacyPersonAddress first).
export function legacyOpenRecordAddress(pathname: string, search: string): string | null {
  const params = new URLSearchParams(search)
  const match = params.get('peek')?.match(/^(task|exam):(.+)$/)
  if (!match || !RECORD_ID.test(match[2])) return null
  params.delete('peek')
  const name = pathname === '/management/approvals' && match[1] === 'task' ? 'kayit' : OPEN_RECORD_PARAM
  params.delete(name)
  const query = [params.toString(), `${name}=${match[1]}:${match[2]}`].filter(Boolean).join('&')
  return `${pathname}?${query}`
}

// The person addresses used before ADR-0028, turned into the one record address (the department kept when it is valid):
// the record page under the Görevlendirme sırası (`/points/<id>`) and a person preview on any screen (`?peek=person:<id>`).
// null for every other address. Old mail and bookmarks keep working.
export function legacyPersonAddress(pathname: string, search: string): string | null {
  const params = new URLSearchParams(search)
  const fromPoints = /^\/points\/([^/]+)$/.exec(pathname)?.[1]
  const fromPeek = params.get('peek')?.match(/^person:(.+)$/)?.[1]
  const id = fromPoints ?? fromPeek
  if (!id || !RECORD_ID.test(id)) return null
  return recordHref('person', id, asDepartment(params.get('department')))
}
