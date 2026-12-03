import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { describe, expect, it } from 'vitest'

// ADR-0017 1-A: lists fill the panel; a reading block uses the one reading width (`max-w-(--read-w)`), never a number of its own.
const SRC = join(process.cwd(), 'src')
const CAP = /max-w-(180|3xl|2xl|xl|160|\[40rem\])(?![\w-])/
// The calendar's own files are changed in another part of this round (spec W3).
const CALENDAR = ['src/features/calendar/components/weekly-schedule.tsx', 'src/components/design-system/month-grid.tsx']
// Management forms outside this part's files; they move to the reading width when they are next touched.
function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return files(path)
    return /\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name) ? [path] : []
  })
}

describe('page width', () => {
  it('no screen writes its own width cap', () => {
    const capped = files(SRC)
      .map((path) => relative(process.cwd(), path))
      .filter((path) => ![...CALENDAR].includes(path))
      .filter((path) => CAP.test(readFileSync(path, 'utf8')))
    expect(capped).toEqual([])
  })
})
