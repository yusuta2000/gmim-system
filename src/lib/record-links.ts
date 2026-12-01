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
  person: '/points',
  announcement: '/announcements',
}

// Pass `department` when the link must carry it: always for dekan inside the portal, and in mail (decision 16).
export function recordHref(kind: RecordKind, id: string, department?: RecordDepartment): string {
  const path = `${recordPath[kind]}/${encodeURIComponent(id)}`
  return department ? `${path}?department=${department}` : path
}
