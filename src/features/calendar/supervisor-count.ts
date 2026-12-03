// How full an exam's supervision is, in the words the calendar card and the record share (ADR-0017 4-K1).
export function supervisorCount(assigned: number, required: number): string {
  return `${assigned} atandı · ${required} gerekli`
}
