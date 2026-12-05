// GET /api/tasks with `donem=acik` and `benzer=<görev>` (E1 bilet 02): the contract and the visibility of the notice task.
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { actors } from '@/test/visibility-fixtures'

const tables = vi.hoisted(() => ({ current: {} as Record<string, Record<string, unknown>[]> }))
vi.mock('@/lib/db', async () => {
  const { createFakeDb } = await import('@/test/apply-where')
  const { visibilityTables } = await import('@/test/visibility-fixtures')
  tables.current = { ...visibilityTables, academicPeriod: [] }
  return { db: createFakeDb(tables.current) }
})

const sessionState = vi.hoisted(() => ({ current: null as null | { id: string; name: string; role: string; department: string } }))
vi.mock('@/lib/auth/session', () => {
  class UnauthenticatedError extends Error {}
  return {
    UnauthenticatedError,
    requireSession: async () => {
      if (!sessionState.current) throw new UnauthenticatedError()
      return sessionState.current
    },
  }
})

// `failure` stands in for a database whose AcademicPeriod table is missing (Prisma P2021) or broken in another way.
const periodRead = vi.hoisted(() => ({ failure: null as null | Error }))
vi.mock('@/features/periods/server/period-service', async (importOriginal) => {
  const original = await importOriginal<typeof import('@/features/periods/server/period-service')>()
  // The period start (E2's findPeriodStart) reads the period table: a missing table counts as no period, anything else fails.
  return { ...original, findPeriodStart: async (department: Parameters<typeof original.findPeriodStart>[0]) => {
    if (periodRead.failure) {
      if ((periodRead.failure as { code?: string }).code === 'P2021') return null
      throw periodRead.failure
    }
    return original.findPeriodStart(department)
  } }
})

import { GET } from '@/app/api/tasks/route'
import { GET as pointsGET } from '@/app/api/points/route'

const as = (key: string) => { sessionState.current = actors.find((actor) => actor.key === key)!.user }
const get = (department: string, query: string) => GET(new Request(`http://localhost/api/tasks?department=${department}&${query}`))
const ids = (body: { items: { id: string }[] }) => body.items.map(({ id }) => id)
// task-peer-pending-gmim and task-peer-gmim: same person, same Barem, same day (rule b).
const NOTICE = 'task-peer-pending-gmim'
const asked = `donem=acik&benzer=${NOTICE}&assistantId=peer-gmim`

// Descriptions that tell the cases apart (the fixture's own all share the word "Görev"): the notice and task-peer-* are alike by words.
beforeAll(() => {
  const text: Record<string, string> = {
    'task-peer-pending': 'Toplantı tutanağı', 'task-peer': 'Toplantı tutanağı hazırlandı',
    'task-peer-sup': 'Sınav gözetmenliği Alfa', 'task-peer-sup2': 'Sınav gözetmenliği Beta',
  }
  for (const row of tables.current.task) {
    const match = /^(task-peer(?:-pending|-sup2|-sup)?)-(gmim|duim)$/.exec(row.id as string)
    if (match) row.description = text[match[1]]
  }
})

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-12-04T09:00:00.000Z'))
  tables.current.academicPeriod.length = 0
  periodRead.failure = null
})
afterEach(() => vi.useRealTimers())

describe('donem=acik with benzer', () => {
  it('returns the person tasks in range, similar first, without the notice and without counting it', async () => {
    as('admin-gmim')
    const response = await get('GMIM', asked)
    expect(response.status).toBe(200)
    const body = await response.json()
    expect(ids(body)).toEqual(['task-peer-gmim', 'task-peer-sup2-gmim', 'task-peer-sup-gmim'])
    expect(body.items.map((item: { benzer: boolean }) => item.benzer)).toEqual([true, false, false])
    expect(body.total).toBe(3)
    // The fixture's Dönem Yönetimi action (1 Nov) is a period start, later than 30 days before the notice (11 Oct).
    expect(body.donemAcik).toBe(true)
    expect(body.aralik).toEqual({ from: '2026-10-11', to: '2026-12-04' })
  })

  it('starts at the period start when it is earlier than 30 days before the notice', async () => {
    // The period start is the Görevlendirme sırası's (E2, ADR-0025): the later of the open period and the last Dönem
    // Yönetimi action. Without that action here, the open period's start.
    const saved = tables.current.importLog.splice(0)
    tables.current.academicPeriod.push({ id: 'p1', department: 'GMIM', name: '2026-27 Güz', status: 'open', startsAt: new Date('2026-09-14T21:00:00.000Z'), endsAt: null })
    try {
      as('admin-gmim')
      const body = await (await get('GMIM', asked)).json()
      expect(body.donemAcik).toBe(true)
      expect(body.aralik.from).toBe('2026-09-15')
    } finally {
      tables.current.importLog.push(...saved)
    }
  })

  it('without any period start keeps 30 days before the notice', async () => {
    const saved = tables.current.importLog.splice(0)
    try {
      as('admin-gmim')
      const body = await (await get('GMIM', asked)).json()
      expect(body.donemAcik).toBe(false)
      expect(body.aralik).toEqual({ from: '2026-10-11', to: '2026-12-04' })
    } finally {
      tables.current.importLog.push(...saved)
    }
  })

  it('searches the description, similar ones still first, and pages', async () => {
    as('admin-gmim')
    const found = await (await get('GMIM', `${asked}&search=gözetmenliği`)).json()
    expect(ids(found)).toEqual(['task-peer-sup2-gmim', 'task-peer-sup-gmim'])
    const second = await (await get('GMIM', `${asked}&pageSize=1&page=2`)).json()
    expect(ids(second)).toEqual(['task-peer-sup2-gmim'])
    expect(second.total).toBe(3)
    expect(second.totalPages).toBe(3)
  })

  it('lets an Ar.Gör read the notice of their own task', async () => {
    as('user-gmim')
    const response = await get('GMIM', 'donem=acik&benzer=task-user-pending-gmim')
    expect(response.status).toBe(200)
    expect(ids(await response.json()).every((id) => id.includes('user-gmim') || id.startsWith('task-user'))).toBe(true)
  })

  it("is 404 for an Ar.Gör asking with a colleague's task", async () => {
    as('user-gmim')
    expect((await get('GMIM', `donem=acik&benzer=${NOTICE}`)).status).toBe(404)
    expect((await get('GMIM', `donem=acik&benzer=${NOTICE}&assistantId=peer-gmim`)).status).toBe(404)
  })

  // E3 bilet 04 (ADR-0028): asking for a colleague is 404, so the colleague's existence does not leak (before: 200 with
  // the reader's own tasks).
  it("is 404 for an Ar.Gör asking for a colleague's tasks by person id, without a notice", async () => {
    as('user-gmim')
    expect((await get('GMIM', 'donem=acik&assistantId=peer-gmim')).status).toBe(404)
    const own = await get('GMIM', 'donem=acik&assistantId=user-gmim')
    expect(own.status).toBe(200)
    expect((await own.json()).items.every((item: { assistantId: string }) => item.assistantId === 'user-gmim')).toBe(true)
  })

  it("counts the notice's day by the Istanbul calendar, not UTC", async () => {
    // 4 December 00:30 in Istanbul is still 3 December in UTC: 30 days before is 4 November, not 3 November.
    const notice = tables.current.task.find((row) => row.id === NOTICE)!
    const saved = notice.date
    notice.date = new Date('2026-12-03T21:30:00.000Z')
    // No period start, so the 30-day rule alone decides.
    const log = tables.current.importLog.splice(0)
    try {
      as('admin-gmim')
      const body = await (await get('GMIM', asked)).json()
      expect(body.aralik).toEqual({ from: '2026-11-04', to: '2026-12-04' })
    } finally {
      notice.date = saved
      tables.current.importLog.push(...log)
    }
  })

  it("is 404 for the other department's Temsilci", async () => {
    as('admin-duim')
    expect((await get('DUIM', asked)).status).toBe(404)
    expect((await get('GMIM', asked)).status).toBe(404)
  })

  it('is 404 when the person id does not match the notice, or the notice does not exist', async () => {
    as('admin-gmim')
    expect((await get('GMIM', `donem=acik&benzer=${NOTICE}&assistantId=user-gmim`)).status).toBe(404)
    expect((await get('GMIM', 'donem=acik&benzer=no-such-task&assistantId=peer-gmim')).status).toBe(404)
  })

  it("queries the notice's department for the Dekan whatever department is asked", async () => {
    as('dekan')
    const body = await (await get('GMIM', 'donem=acik&benzer=task-peer-pending-duim&assistantId=peer-duim')).json()
    expect(ids(body)).toEqual(['task-peer-duim', 'task-peer-sup2-duim', 'task-peer-sup-duim'])
  })

  it('refuses benzer without donem=acik', async () => {
    as('admin-gmim')
    expect((await get('GMIM', `benzer=${NOTICE}&assistantId=peer-gmim`)).status).toBe(400)
  })
})

// E3 bilet 04: the person's record lists every task of the period (kişi kipi): from the period start, with no end and
// no 30-day floor; with no period start, every task. The approved count is the Görevlendirme sırası's own.
describe('donem=acik for a person, without a notice', () => {
  const extra = [
    { id: 'peer-before', assistantId: 'peer-gmim', date: new Date('2026-10-20T00:00:00.000Z'), status: 'approved', source: 'external' },
    { id: 'peer-future', assistantId: 'peer-gmim', date: new Date('2027-01-05T00:00:00.000Z'), status: 'assigned', source: 'auto_assigned' },
    { id: 'peer-absence', assistantId: 'peer-gmim', date: new Date('2026-11-20T00:00:00.000Z'), status: 'approved', source: 'absence_compensation' },
  ]
  beforeEach(() => {
    for (const row of extra) tables.current.task.push({ ...tables.current.task.find((task) => task.id === 'task-peer-gmim'), ...row, description: `Görev ${row.id}` })
  })
  afterEach(() => { tables.current.task.splice(tables.current.task.length - extra.length) })

  it('lists every task from the period start on, future ones too, and nothing before it', async () => {
    as('admin-gmim')
    const body = await (await get('GMIM', 'donem=acik&assistantId=peer-gmim&pageSize=50')).json()
    expect(body.kip).toBe('kisi')
    expect(ids(body).sort()).toEqual(['peer-absence', 'peer-future', 'task-peer-gmim', 'task-peer-pending-gmim', 'task-peer-sup-gmim', 'task-peer-sup2-gmim'])
    expect(body.aralik).toEqual({ from: '2026-11-01', to: null })
  })

  it('lists every task when there is no period start', async () => {
    const saved = tables.current.importLog.splice(0)
    try {
      as('admin-gmim')
      const body = await (await get('GMIM', 'donem=acik&assistantId=peer-gmim&pageSize=50')).json()
      expect(ids(body)).toContain('peer-before')
      expect(body.aralik).toEqual({ from: null, to: null })
      expect(body.donemAcik).toBe(false)
    } finally {
      tables.current.importLog.push(...saved)
    }
  })

  it('says the approved count without Yurtdışı Telafisi, equal to the Görevlendirme sırası, whatever the search', async () => {
    as('admin-gmim')
    const table = await (await pointsGET(new Request('http://localhost/api/points?department=GMIM'))).json()
    const row = table.people.find((person: { id: string }) => person.id === 'peer-gmim')
    const body = await (await get('GMIM', 'donem=acik&assistantId=peer-gmim')).json()
    expect(body.onayliSayi).toBe(row.periodTaskCount)
    expect(body.onayliSayi).toBe(2)
    expect((await (await get('GMIM', 'donem=acik&assistantId=peer-gmim&search=absence')).json()).onayliSayi).toBe(2)
  })

  it("reads the Dekan's request with the person's own department", async () => {
    as('dekan')
    const body = await (await get('GMIM', 'donem=acik&assistantId=peer-duim')).json()
    expect(ids(body).every((id) => id.endsWith('-duim'))).toBe(true)
    expect(body.items.length).toBeGreaterThan(0)
  })

  it("is 404 for the other department's Temsilci", async () => {
    as('admin-duim')
    expect((await get('DUIM', 'donem=acik&assistantId=peer-gmim')).status).toBe(404)
  })
})

describe('when the AcademicPeriod table is missing', () => {
  it('counts it as no open period: 200, donemAcik false, 30 days before the notice', async () => {
    periodRead.failure = Object.assign(new Error('The table `public.AcademicPeriod` does not exist'), { code: 'P2021' })
    as('admin-gmim')
    const response = await get('GMIM', asked)
    expect(response.status).toBe(200)
    const body = await response.json()
    expect(body.donemAcik).toBe(false)
    expect(body.aralik).toEqual({ from: '2026-10-11', to: '2026-12-04' })
  })

  it('still fails on any other error', async () => {
    periodRead.failure = Object.assign(new Error('connection lost'), { code: 'P1001' })
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    as('admin-gmim')
    expect((await get('GMIM', asked)).status).toBe(500)
  })
})

describe('without the new parameters', () => {
  it('answers as before: no similarity fields', async () => {
    as('admin-gmim')
    const body = await (await get('GMIM', 'assistantId=peer-gmim')).json()
    expect(body).not.toHaveProperty('donemAcik')
    expect(body.items[0]).not.toHaveProperty('benzer')
  })
})
