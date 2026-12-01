// The term the sign-in cover names, read from the date in Istanbul: autumn September–January, spring February–June,
// summer July–August. It needs no database read, so the first screen stays fast (ADR-0007).
export function academicTerm(date: Date) {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Istanbul', year: 'numeric', month: 'numeric' }).formatToParts(date)
  const year = Number(parts.find((part) => part.type === 'year')!.value)
  const month = Number(parts.find((part) => part.type === 'month')!.value)
  const start = month >= 9 ? year : year - 1
  const name = month >= 9 || month === 1 ? 'Güz' : month <= 6 ? 'Bahar' : 'Yaz'
  return `${start}–${start + 1} ${name}`
}
