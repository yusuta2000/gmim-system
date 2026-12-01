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
