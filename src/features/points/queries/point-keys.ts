export const pointsKeys = {
  all: ['points'] as const,
  department: (department: string) => [...pointsKeys.all, department] as const,
  // One person's summary (Peek, preview card) sits under the department's points, so anything that makes the points
  // table stale makes it stale too.
  people: (department: string) => [...pointsKeys.department(department), 'person'] as const,
  person: (department: string, id: string) => [...pointsKeys.people(department), id] as const,
}
