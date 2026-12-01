// The one place that knows a record's address. Notifications, mail and entity links call this.
// Kinds without a record page yet point at their list; D5b and D7 turn them into record addresses.
export type RecordKind = 'task' | 'exam' | 'person' | 'announcement'
export type RecordDepartment = 'GMIM' | 'DUIM'

export function asDepartment(value: string | null | undefined): RecordDepartment | undefined {
  return value === 'GMIM' || value === 'DUIM' ? value : undefined
}

const listPath: Record<Exclude<RecordKind, 'task' | 'announcement'>, string> = {
  exam: '/calendar',
  person: '/points',
}

// Pass `department` when the link must carry it: always for dekan inside the portal, and in mail (decision 16).
export function recordHref(kind: RecordKind, id: string, department?: RecordDepartment): string {
  const path = kind === 'task' ? `/tasks/${encodeURIComponent(id)}`
    : kind === 'announcement' ? `/announcements/${encodeURIComponent(id)}`
    : listPath[kind]
  return department ? `${path}?department=${department}` : path
}
