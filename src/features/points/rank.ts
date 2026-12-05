// Görevlendirme sırası ("rank"), the one place it is computed (DESIGN.md "Sıra şeridi", spec invariant 8):
// 1 = lowest points = next to get a task. Only active people are ranked; equal totals keep list order
// (the `order` field), then id, so the rank never depends on the order rows arrive in.
// Callers pass the people of one department who can get tasks (Ar.Gör and Temsilci).

export type RankablePerson = { id: string; totalPoints: number; order: number; isActive: boolean }

// `total` is how many people are ranked, for "3 / 10"; `person` is the row given in, so callers keep its other fields.
export type Rank<T extends RankablePerson = RankablePerson> = { id: string; rank: number; total: number; person: T }

export function rankPeople<T extends RankablePerson>(people: readonly T[]): Rank<T>[] {
  const ranked = people
    .filter((person) => person.isActive)
    .sort((a, b) => a.totalPoints - b.totalPoints || a.order - b.order || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
  return ranked.map((person, index) => ({ id: person.id, rank: index + 1, total: ranked.length, person }))
}

// Eşit pay (ADR-0025), computed beside the rank from the same people: the ranked (active) people's points ÷ their
// count; a person's deviation is their total − that share, so someone ahead in the order never has a higher one.
// The share is rounded to one decimal and each deviation is read off that shown share, so "total − shown share" is
// always the shown deviation; the screen and the Excel file show the same numbers.
// Passive people have no deviation; with nobody active there is no share (null).
export type FairShare = { share: number; departmentPoints: number; count: number; deviations: Map<string, number> }

export function fairShareOf(people: readonly RankablePerson[]): FairShare | null {
  const ranked = people.filter((person) => person.isActive)
  if (!ranked.length) return null
  const departmentPoints = ranked.reduce((sum, person) => sum + person.totalPoints, 0)
  const share = oneDecimal(departmentPoints / ranked.length)
  const deviations = new Map(ranked.map((person) => [person.id, oneDecimal(person.totalPoints - share)]))
  return { share, departmentPoints, count: ranked.length, deviations }
}

// Avoids -0 and float noise (10.299999 → 10.3).
function oneDecimal(value: number) {
  const rounded = Math.round(value * 10) / 10
  return Object.is(rounded, -0) ? 0 : rounded
}
