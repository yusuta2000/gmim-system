// The one place that knows a record's address. Notifications, mail and entity links call this.
// Kinds without a record page yet point at their list; D5b, D7 and D8 turn them into record addresses.
export type RecordKind = 'task' | 'exam' | 'person' | 'announcement'
export type RecordDepartment = 'GMIM' | 'DUIM'

export function asDepartment(value: string | null | undefined): RecordDepartment | undefined {
  return value === 'GMIM' || value === 'DUIM' ? value : undefined
}

// Kinds with a record page: <path>/<id>.
const recordPath: Partial<Record<RecordKind, string>> = {
  task: '/tasks',
  exam: '/calendar/exams',
  person: '/points',
}

const listPath: Record<Exclude<RecordKind, 'task'>, string> = {
  exam: '/calendar',
  person: '/points',
  announcement: '/announcements',
}

// Pass `department` when the link must carry it: always for dekan inside the portal, and in mail (decision 16).
export function recordHref(kind: RecordKind, id: string, department?: RecordDepartment): string {
  const record = recordPath[kind]
  const path = record ? `${record}/${encodeURIComponent(id)}` : listPath[kind as Exclude<RecordKind, 'task'>]
  return department ? `${path}?department=${department}` : path
}
