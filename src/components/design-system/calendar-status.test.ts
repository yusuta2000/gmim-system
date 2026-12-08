import { describe, expect, it } from 'vitest'
import { statusLabel } from '@/lib/format'
import { CALENDAR_STATUS_LABEL } from './calendar-status'

// The calendar writes status words in its own lower-case, third-person form, but the meaning must be the app's one
// status vocabulary (src/lib/format.ts): a task waiting on its assignee is not the same as one waiting for approval.
describe('takvim durum sözlüğü', () => {
  it('atanmış görev için uygulamanın "Yanıt bekliyor" sözünü kullanır', () => {
    expect(CALENDAR_STATUS_LABEL.pending).toBe(statusLabel('assigned', 'manager').toLocaleLowerCase('tr'))
  })

  it('bildirilen ve onay bekleyen görev için uygulamanın "Onay bekliyor" sözünü kullanır', () => {
    expect(CALENDAR_STATUS_LABEL['awaiting-approval']).toBe(statusLabel('pending', 'manager').toLocaleLowerCase('tr'))
  })

  it('yanıt bekleyen ile onay bekleyen ayrı sözlerdir', () => {
    expect(CALENDAR_STATUS_LABEL.pending).not.toBe(CALENDAR_STATUS_LABEL['awaiting-approval'])
  })
})
