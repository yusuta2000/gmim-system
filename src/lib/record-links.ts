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

export function personnelRecordHref(id: string, department?: RecordDepartment): string {
  const path = `/people/${encodeURIComponent(id)}`
  return department ? `${path}?department=${department}` : path
}

export function personnelRecordId(pathname: string): string | undefined {
  return /^\/people\/([A-Za-z0-9_-]+)$/.exec(pathname)?.[1]
}

const RECORD_ID = /^[A-Za-z0-9_-]+$/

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
