import { beforeEach, describe, expect, it, vi } from 'vitest'

// The period table and the audit log are a small fake database that applies the route's `where` (apply-where), so
// a test states rows and the route's own filter decides; the period table can also be made missing (P2021).
const store = vi.hoisted(() => ({ academicPeriod: [] as Record<string, unknown>[], importLog: [] as Record<string, unknown>[], task: [] as Record<string, unknown>[] }))
vi.mock('@/lib/db', async () => {
  const { createFakeDb } = await import('@/test/apply-where')
  const fake = createFakeDb(store)
  return {
    db: {
      researchAssistant: { findMany: vi.fn() },
      task: { groupBy: vi.fn() },
      pointCategory: { findMany: vi.fn() },
      academicPeriod: { findFirst: vi.fn((args) => fake.academicPeriod.findFirst(args)) },
      importLog: { findFirst: vi.fn((args) => fake.importLog.findFirst(args)) },
      periodTasks: fake.task,
    },
  }
})

vi.mock('@/lib/auth/session', () => ({
  requireSession: vi.fn(),
  UnauthenticatedError: class UnauthenticatedError extends Error {},
}))

import { db } from '@/lib/db'
import { requireSession } from '@/lib/auth/session'
import { GET } from '@/app/api/points/route'

const session = requireSession as unknown as ReturnType<typeof vi.fn>
const assistants = db.researchAssistant as unknown as { findMany: ReturnType<typeof vi.fn> }
const tasks = db.task as unknown as { groupBy: ReturnType<typeof vi.fn> }
const pointCategories = db.pointCategory as unknown as { findMany: ReturnType<typeof vi.fn> }
const periods = db.academicPeriod as unknown as { findFirst: ReturnType<typeof vi.fn> }
const periodTasks = (db as unknown as { periodTasks: { groupBy: (args: never) => Promise<unknown> } }).periodTasks

type TaskRow = { assistantId: string; points: number; date: Date; category: { name: string } | null }

// The route asks the database for per assistant and category totals; the fixtures stay task rows (as before) and are grouped here the way the database would.
function setTasks(rows: TaskRow[]) {
  const names = [...new Set(rows.flatMap((row) => (row.category ? [row.category.name] : [])))]
  pointCategories.findMany.mockResolvedValue(names.map((name) => ({ id: `cat-${name}`, name })))
  const groups = new Map<string, TaskRow[]>()
  for (const row of rows) {
    const key = `${row.assistantId}|${row.category?.name ?? ''}`
    groups.set(key, [...(groups.get(key) ?? []), row])
  }
  const breakdown = [...groups.values()].map((group) => ({
    assistantId: group[0].assistantId,
    categoryId: group[0].category ? `cat-${group[0].category.name}` : null,
    _sum: { points: group.reduce((sum, row) => sum + row.points, 0) },
    _count: { _all: group.length },
    _max: { date: new Date(Math.max(...group.map((row) => row.date.getTime()))) },
  }))
  // Two separate grouped reads: the breakdown (by person and category) and the period count (by person). The period
  // read gets its own answer, from the task rows in `store.task`, filtered by the route's own `where`.
  tasks.groupBy.mockImplementation(async (args: { by: string[] }) => (args.by.includes('categoryId') ? breakdown : periodTasks.groupBy(args as never)))
}

type PeriodTask = { assistantId: string; date: string; status?: string; source?: string }
const periodTask = ({ assistantId, date, status = 'approved', source = 'external' }: PeriodTask, index: number) =>
  ({ id: `pt-${index}`, assistantId, date: new Date(`${date}T00:00:00.000Z`), status, source, points: 1 })
function setPeriodData({ tasks: rows = [], periods: open = [], logs = [] }: { tasks?: PeriodTask[]; periods?: Record<string, unknown>[]; logs?: Record<string, unknown>[] }) {
  store.task = rows.map(periodTask)
  store.academicPeriod = open
  store.importLog = logs
}
const openPeriod = (department: string, startsAt: string) => ({ id: `period-${department}-${startsAt}`, name: `${department}-x`, department, startsAt: new Date(startsAt), endsAt: null, status: 'open' })
// The two ways a Dönem Yönetimi action is logged (period service, and the legacy path when the table is missing).
const periodLog = (department: string, createdAt: string, legacy = false) => ({
  id: `log-${department}-${createdAt}`, fileName: `period:${department}:reset:admin-1`, fileType: 'audit', recordCount: 2, status: 'completed',
  error: JSON.stringify({ action: 'reset', department, requesterId: 'admin-1', affected: 2, ...(legacy ? { storage: 'legacy' } : {}) }), createdAt: new Date(createdAt),
})
const missingTable = () => periods.findFirst.mockRejectedValueOnce(Object.assign(new Error('The table AcademicPeriod does not exist'), { code: 'P2021' }))

describe('points route', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    setPeriodData({})
    assistants.findMany.mockResolvedValue([
      { id: 'user-1', name: 'Ada', totalPoints: 12, order: 1, isActive: true, role: 'user' },
      { id: 'admin-1', name: 'Bora', totalPoints: 20, order: 2, isActive: true, role: 'admin' },
    ])
    setTasks([
      { assistantId: 'user-1', points: 4, date: new Date('2026-07-01'), category: { name: 'Sınav' } },
      { assistantId: 'user-1', points: 2, date: new Date('2026-06-01'), category: null },
    ])
  })

  it('shows a regular user active scores and only their own breakdown (G6)', async () => {
    session.mockResolvedValue({ id: 'user-1', name: 'Ada', role: 'user', department: 'GMIM' })

    const response = await GET(new Request('http://localhost/api/points'))
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.canViewDetails).toBe(false)
    expect(assistants.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { department: 'GMIM', role: { in: ['admin', 'user'] }, OR: [{ isActive: true }, { id: 'user-1' }] },
    }))
    expect(tasks.groupBy).toHaveBeenCalledWith(expect.objectContaining({
      where: { assistant: { department: 'GMIM' }, status: 'approved', assistantId: 'user-1' },
    }))
    const me = data.people.find((person: { id: string }) => person.id === 'user-1')
    const other = data.people.find((person: { id: string }) => person.id === 'admin-1')
    expect(me).toEqual(expect.objectContaining({ name: 'Ada', totalPoints: 12, isCurrentUser: true }))
    expect(me.details).toEqual(expect.objectContaining({ approvedTaskCount: 2, approvedPoints: 6 }))
    expect(other).toEqual(expect.objectContaining({ name: 'Bora', totalPoints: 20 }))
    expect(other).not.toHaveProperty('details')
  })

  it('adds approved-task detail aggregates for managers', async () => {
    session.mockResolvedValue({ id: 'admin-1', name: 'Bora', role: 'admin', department: 'GMIM' })

    const response = await GET(new Request('http://localhost/api/points?department=GMIM'))
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.canViewDetails).toBe(true)
    expect(data.people[0].details).toEqual(expect.objectContaining({ approvedTaskCount: 2, approvedPoints: 6, averagePoints: 3 }))
    expect(data.people[0].details.categories).toEqual([
      { name: 'Sınav', points: 4, count: 1 },
      { name: 'Diğer', points: 2, count: 1 },
    ])
    expect(assistants.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { department: 'GMIM', role: { in: ['admin', 'user'] } },
    }))
    expect(tasks.groupBy).toHaveBeenCalledWith(expect.objectContaining({
      where: { assistant: { department: 'GMIM' }, status: 'approved' },
    }))
  })

  // Brief §4 demo list, in the order the database returns it (passive people last). The expected ranks are the
  // brief's own numbers: 1 = lowest points = next to get a task; equal totals keep list order.
  const demoList = [
    { id: 'emre', name: 'Emre Aydın', totalPoints: 8, order: 1, isActive: true, role: 'user' },
    { id: 'mehmet', name: 'Mehmet Kaplan', totalPoints: 10, order: 2, isActive: true, role: 'user' },
    { id: 'can', name: 'Can Öztürk', totalPoints: 10, order: 3, isActive: true, role: 'user' },
    { id: 'burak', name: 'Burak Demir', totalPoints: 10, order: 4, isActive: true, role: 'user' },
    { id: 'selin', name: 'Selin Korkmaz', totalPoints: 10, order: 5, isActive: true, role: 'user' },
    { id: 'ayse', name: 'Ayşe Yıldırım', totalPoints: 12, order: 6, isActive: true, role: 'user' },
    { id: 'zeynep', name: 'Zeynep Arslan', totalPoints: 13, order: 7, isActive: true, role: 'admin' },
    { id: 'muhammed', name: 'Muhammed Mustafa Abdurrahmanoğulları', totalPoints: 13, order: 8, isActive: true, role: 'user' },
    { id: 'elif', name: 'Elif Şahin', totalPoints: 15, order: 9, isActive: true, role: 'user' },
    { id: 'deniz', name: 'Deniz Çelik', totalPoints: 17, order: 10, isActive: true, role: 'user' },
    { id: 'pasif', name: 'Pasif Kişi', totalPoints: 1, order: 11, isActive: false, role: 'user' },
  ]
  const demoRanks = ['emre', 'mehmet', 'can', 'burak', 'selin', 'ayse', 'zeynep', 'muhammed', 'elif', 'deniz']

  it('lists active people in rank order for the demo list (characterization)', async () => {
    session.mockResolvedValue({ id: 'zeynep', name: 'Zeynep Arslan', role: 'admin', department: 'GMIM' })
    assistants.findMany.mockResolvedValue(demoList)

    const data = await (await GET(new Request('http://localhost/api/points'))).json()

    expect(data.people.filter((person: { isActive: boolean }) => person.isActive).map((person: { id: string }) => person.id)).toEqual(demoRanks)
  })

  it('ranks match rankPeople for the demo list', async () => {
    session.mockResolvedValue({ id: 'can', name: 'Can Öztürk', role: 'user', department: 'GMIM' })
    assistants.findMany.mockResolvedValue(demoList)

    const data = await (await GET(new Request('http://localhost/api/points'))).json()
    const rankById = Object.fromEntries(data.people.map((person: { id: string; rank: number | null }) => [person.id, person.rank]))

    expect(demoRanks.map((id) => rankById[id])).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
    expect(rankById.pasif).toBeNull()
    expect(data.rankedCount).toBe(10)
  })

  it('returns the same totals and breakdown for the fixture', async () => {
    session.mockResolvedValue({ id: 'admin-1', name: 'Bora', role: 'admin', department: 'GMIM' })
    setTasks([
      { assistantId: 'user-1', points: 4, date: new Date('2026-07-01T00:00:00.000Z'), category: { name: 'Sınav' } },
      { assistantId: 'user-1', points: 3, date: new Date('2026-06-15T00:00:00.000Z'), category: { name: 'Sınav' } },
      { assistantId: 'user-1', points: 5, date: new Date('2026-05-01T00:00:00.000Z'), category: { name: 'Ders' } },
      { assistantId: 'user-1', points: 2, date: new Date('2026-06-01T00:00:00.000Z'), category: null },
      { assistantId: 'admin-1', points: 1, date: new Date('2026-04-01T00:00:00.000Z'), category: { name: 'Ders' } },
    ])

    const data = await (await GET(new Request('http://localhost/api/points'))).json()

    expect(data).toEqual({
      department: 'GMIM',
      canViewDetails: true,
      rankedCount: 2,
      // 12 + 20 = 32 over 2: share 16.
      fairShare: { share: 16, departmentPoints: 32, count: 2, periodStart: null },
      people: [
        {
          id: 'user-1', name: 'Ada', totalPoints: 12, isActive: true, role: 'user', isCurrentUser: false, rank: 1, deviation: -4, periodTaskCount: 0, lastTaskDate: null,
          details: {
            approvedTaskCount: 4, approvedPoints: 14, averagePoints: 3.5, lastTaskDate: '2026-07-01T00:00:00.000Z',
            categories: [{ name: 'Sınav', points: 7, count: 2 }, { name: 'Ders', points: 5, count: 1 }, { name: 'Diğer', points: 2, count: 1 }],
          },
        },
        {
          id: 'admin-1', name: 'Bora', totalPoints: 20, isActive: true, role: 'admin', isCurrentUser: true, rank: 2, deviation: 4, periodTaskCount: 0, lastTaskDate: null,
          details: { approvedTaskCount: 1, approvedPoints: 1, averagePoints: 1, lastTaskDate: '2026-04-01T00:00:00.000Z', categories: [{ name: 'Ders', points: 1, count: 1 }] },
        },
      ],
    })
  })

  // E2 / ADR-0025: equal share = active ranked people's total ÷ their count; deviation = total − share, one decimal.
  // Demo list: 8+10+10+10+10+12+13+13+15+17 = 118 points over 10 people, share 11.8 (worked by hand).
  const demoDeviations: Record<string, number> = {
    emre: -3.8, mehmet: -1.8, can: -1.8, burak: -1.8, selin: -1.8, ayse: 0.2, zeynep: 1.2, muhammed: 1.2, elif: 3.2, deniz: 5.2,
  }

  it('gives everyone the equal share and every active person\'s deviation (Ar.Gör reader, ADR-0023 madde 1)', async () => {
    session.mockResolvedValue({ id: 'can', name: 'Can Öztürk', role: 'user', department: 'GMIM' })
    assistants.findMany.mockResolvedValue(demoList)

    const data = await (await GET(new Request('http://localhost/api/points'))).json()

    expect(data.fairShare).toEqual(expect.objectContaining({ share: 11.8, departmentPoints: 118, count: 10 }))
    const byId = Object.fromEntries(data.people.map((person: { id: string }) => [person.id, person]))
    for (const [id, deviation] of Object.entries(demoDeviations)) expect(byId[id].deviation, id).toBe(deviation)
    expect(byId.pasif).not.toHaveProperty('deviation')
    // Only the reader's own breakdown (ADR-0023 madde 2).
    expect(data.people.filter((person: { details?: unknown }) => person.details).map((person: { id: string }) => person.id)).toEqual(['can'])
  })

  it('never shows a higher deviation for someone ahead in the order, and keeps list order on equal totals', async () => {
    session.mockResolvedValue({ id: 'zeynep', name: 'Zeynep Arslan', role: 'admin', department: 'GMIM' })
    assistants.findMany.mockResolvedValue(demoList)

    const data = await (await GET(new Request('http://localhost/api/points'))).json()
    const ranked = data.people.filter((person: { rank: number | null }) => person.rank).sort((a: { rank: number }, b: { rank: number }) => a.rank - b.rank)

    expect(ranked.map((person: { id: string }) => person.id)).toEqual(demoRanks)
    ranked.slice(1).forEach((person: { deviation: number }, index: number) => expect(ranked[index].deviation).toBeLessThanOrEqual(person.deviation))
  })

  it('writes a whole share without decimals and rounds an uneven one to one decimal', async () => {
    session.mockResolvedValue({ id: 'admin-1', name: 'Bora', role: 'admin', department: 'GMIM' })
    assistants.findMany.mockResolvedValue([
      { id: 'a', name: 'A', totalPoints: 10, order: 1, isActive: true, role: 'user' },
      { id: 'b', name: 'B', totalPoints: 10, order: 2, isActive: true, role: 'user' },
      { id: 'c', name: 'C', totalPoints: 11, order: 3, isActive: true, role: 'admin' },
    ])

    const data = await (await GET(new Request('http://localhost/api/points'))).json()

    // 31 ÷ 3 = 10.333…: share 10.3; deviations −0.3, −0.3, +0.7.
    expect(data.fairShare).toEqual(expect.objectContaining({ share: 10.3, departmentPoints: 31, count: 3 }))
    expect(data.people.map((person: { deviation: number }) => person.deviation)).toEqual([-0.3, -0.3, 0.7])
  })

  it('reads each deviation off the shown share, so total − shown share is the shown deviation', async () => {
    session.mockResolvedValue({ id: 'admin-1', name: 'Bora', role: 'admin', department: 'GMIM' })
    // 19 × 10 + 15 = 205 over 20: exact share 10.25, shown 10.3. A 10-point person is 0.3 below the shown share (not
    // 0.2, the rounded exact gap), the 15-point person 4.7 above.
    assistants.findMany.mockResolvedValue([
      ...Array.from({ length: 19 }, (_, index) => ({ id: `p${index}`, name: `P${index}`, totalPoints: 10, order: index + 1, isActive: true, role: 'user' })),
      { id: 'top', name: 'Top', totalPoints: 15, order: 20, isActive: true, role: 'user' },
    ])

    const data = await (await GET(new Request('http://localhost/api/points'))).json()

    expect(data.fairShare).toEqual(expect.objectContaining({ share: 10.3, departmentPoints: 205, count: 20 }))
    expect(data.people.find((person: { id: string }) => person.id === 'p0').deviation).toBe(-0.3)
    expect(data.people.find((person: { id: string }) => person.id === 'top').deviation).toBe(4.7)
  })

  it('counts only the active people of the requested department; a Dekan gets each department on its own', async () => {
    const everyone = [
      { id: 'g1', name: 'G1', totalPoints: 10, order: 1, isActive: true, role: 'user', department: 'GMIM' },
      { id: 'g2', name: 'G2', totalPoints: 30, order: 2, isActive: true, role: 'admin', department: 'GMIM' },
      { id: 'g3', name: 'G3', totalPoints: 2, order: 3, isActive: false, role: 'user', department: 'GMIM' },
      { id: 'd1', name: 'D1', totalPoints: 7, order: 1, isActive: true, role: 'user', department: 'DUIM' },
      { id: 'd2', name: 'D2', totalPoints: 8, order: 2, isActive: true, role: 'user', department: 'DUIM' },
      { id: 'd3', name: 'D3', totalPoints: 100, order: 3, isActive: false, role: 'user', department: 'DUIM' },
    ]
    // The database answers the route's own filter: department and Ar.Gör/Temsilci only.
    assistants.findMany.mockImplementation(async ({ where }: { where: { department: string } }) => everyone.filter((row) => row.department === where.department))
    session.mockResolvedValue({ id: 'dekan', name: 'Dekan', role: 'dekan', department: 'GMIM' })

    const gmim = await (await GET(new Request('http://localhost/api/points?department=GMIM'))).json()
    const duim = await (await GET(new Request('http://localhost/api/points?department=DUIM'))).json()

    expect(gmim.fairShare).toEqual(expect.objectContaining({ share: 20, departmentPoints: 40, count: 2 }))
    expect(duim.fairShare).toEqual(expect.objectContaining({ share: 7.5, departmentPoints: 15, count: 2 }))
    expect(duim.people.find((person: { id: string }) => person.id === 'd3')).not.toHaveProperty('deviation')
    expect(assistants.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: expect.objectContaining({ role: { in: ['admin', 'user'] } }) }))
  })

  it('has no equal share when nobody is active', async () => {
    session.mockResolvedValue({ id: 'admin-1', name: 'Bora', role: 'admin', department: 'GMIM' })
    assistants.findMany.mockResolvedValue([{ id: 'p', name: 'P', totalPoints: 3, order: 1, isActive: false, role: 'user' }])

    const data = await (await GET(new Request('http://localhost/api/points'))).json()

    expect(data.fairShare).toBeNull()
    expect(data.people[0]).not.toHaveProperty('deviation')
  })

  // E2 bilet 03 / ADR-0025: "bu dönem" = approved tasks dated on or after the period start (Istanbul day, inclusive);
  // period start = the newer of the open period and the department's last Dönem Yönetimi action; none → every task.
  describe('this period\'s task count and last task', () => {
    const people = [
      { id: 'user-1', name: 'Ada', totalPoints: 12, order: 1, isActive: true, role: 'user' },
      { id: 'admin-1', name: 'Bora', totalPoints: 20, order: 2, isActive: true, role: 'admin' },
      { id: 'old', name: 'Pasif', totalPoints: 3, order: 3, isActive: false, role: 'user' },
    ]
    const tasksOf = [
      { assistantId: 'user-1', date: '2026-10-15' },
      { assistantId: 'user-1', date: '2026-11-10' },
      { assistantId: 'user-1', date: '2026-11-25' },
      { assistantId: 'admin-1', date: '2026-11-05' },
      { assistantId: 'old', date: '2026-11-26' },
    ]
    const read = async () => (await GET(new Request('http://localhost/api/points'))).json()
    const period = (data: { people: { id: string }[] }, id: string) => {
      const person = data.people.find((row) => row.id === id) as Record<string, unknown> | undefined
      return person && { count: person.periodTaskCount, last: person.lastTaskDate }
    }

    beforeEach(() => {
      session.mockResolvedValue({ id: 'admin-1', name: 'Bora', role: 'admin', department: 'GMIM' })
      assistants.findMany.mockResolvedValue(people)
    })

    it('counts from the newer of the open period and the last period action', async () => {
      setPeriodData({ tasks: tasksOf, periods: [openPeriod('GMIM', '2026-11-01T09:00:00.000Z')], logs: [periodLog('GMIM', '2026-11-08T09:00:00.000Z')] })
      const data = await read()
      expect(data.fairShare.periodStart).toBe('2026-11-08')
      expect(period(data, 'user-1')).toEqual({ count: 2, last: '2026-11-25T00:00:00.000Z' })
      expect(period(data, 'admin-1')).toEqual({ count: 0, last: null })

      setPeriodData({ tasks: tasksOf, periods: [openPeriod('GMIM', '2026-11-08T09:00:00.000Z')], logs: [periodLog('GMIM', '2026-11-01T09:00:00.000Z')] })
      expect((await read()).fairShare.periodStart).toBe('2026-11-08')
    })

    it('without the period table counts from the last period action, in either log form', async () => {
      for (const legacy of [false, true]) {
        setPeriodData({ tasks: tasksOf, logs: [periodLog('GMIM', '2026-11-01T09:00:00.000Z', legacy)] })
        missingTable()
        const data = await read()
        expect(data.fairShare.periodStart, `legacy ${legacy}`).toBe('2026-11-01')
        expect(period(data, 'user-1')).toEqual({ count: 2, last: '2026-11-25T00:00:00.000Z' })
        expect(period(data, 'admin-1')).toEqual({ count: 1, last: '2026-11-05T00:00:00.000Z' })
      }
    })

    it('with no period and no period action counts every approved task', async () => {
      setPeriodData({ tasks: tasksOf })
      missingTable()
      const data = await read()
      expect(data.fairShare.periodStart).toBeNull()
      expect(period(data, 'user-1')).toEqual({ count: 3, last: '2026-11-25T00:00:00.000Z' })
    })

    it("does not count the other department's period action", async () => {
      setPeriodData({ tasks: tasksOf, logs: [periodLog('DUIM', '2026-11-20T09:00:00.000Z'), periodLog('GMIM', '2026-11-01T09:00:00.000Z')] })
      const data = await read()
      expect(data.fairShare.periodStart).toBe('2026-11-01')
      expect(period(data, 'user-1')?.count).toBe(2)
    })

    it('counts a task dated on the day of the reset, by the Istanbul day', async () => {
      // 20 Nov 21:30 UTC is 21 Nov 00:30 in Istanbul: the period starts on 21 Nov.
      setPeriodData({
        tasks: [{ assistantId: 'user-1', date: '2026-11-20' }, { assistantId: 'user-1', date: '2026-11-21' }],
        logs: [periodLog('GMIM', '2026-11-20T21:30:00.000Z')],
      })
      const data = await read()
      expect(data.fairShare.periodStart).toBe('2026-11-21')
      expect(period(data, 'user-1')).toEqual({ count: 1, last: '2026-11-21T00:00:00.000Z' })
    })

    it('leaves out waiting and refused tasks and Yurtdışı Telafisi', async () => {
      setPeriodData({
        tasks: [
          { assistantId: 'user-1', date: '2026-11-10' },
          { assistantId: 'user-1', date: '2026-11-20', status: 'pending' },
          { assistantId: 'user-1', date: '2026-11-21', status: 'rejected' },
          { assistantId: 'user-1', date: '2026-11-22', status: 'assigned' },
          { assistantId: 'user-1', date: '2026-11-23', source: 'absence_compensation' },
        ],
      })
      expect(period(await read(), 'user-1')).toEqual({ count: 1, last: '2026-11-10T00:00:00.000Z' })
    })

    it('gives an Ar.Gör every active person\'s count and last task, and no passive person', async () => {
      session.mockResolvedValue({ id: 'user-1', name: 'Ada', role: 'user', department: 'GMIM' })
      assistants.findMany.mockResolvedValue(people.filter((person) => person.isActive))
      setPeriodData({ tasks: tasksOf })
      const data = await read()
      expect(period(data, 'user-1')).toEqual({ count: 3, last: '2026-11-25T00:00:00.000Z' })
      expect(period(data, 'admin-1')).toEqual({ count: 1, last: '2026-11-05T00:00:00.000Z' })
      expect(period(data, 'old')).toBeUndefined()
    })

    it('gives a passive person (seen by a manager, or by themselves) no count and no last task', async () => {
      setPeriodData({ tasks: tasksOf })
      const passive = (await read()).people.find((person: { id: string }) => person.id === 'old')
      expect(passive).not.toHaveProperty('periodTaskCount')
      expect(passive).not.toHaveProperty('lastTaskDate')
    })
  })

  it('rejects cross-department access', async () => {
    session.mockResolvedValue({ id: 'admin-1', name: 'Bora', role: 'admin', department: 'GMIM' })

    const response = await GET(new Request('http://localhost/api/points?department=DUIM'))

    expect(response.status).toBe(403)
    expect(assistants.findMany).not.toHaveBeenCalled()
  })
})
