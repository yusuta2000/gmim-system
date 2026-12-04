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

import { GET } from '@/app/api/tasks/route'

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
    expect(body.donemAcik).toBe(false)
    expect(body.aralik).toEqual({ from: '2026-10-11', to: '2026-12-04' })
  })

  it('starts at the open period start when it is earlier than 30 days before the notice', async () => {
    tables.current.academicPeriod.push({ id: 'p1', department: 'GMIM', name: '2026-27 Güz', status: 'open', startsAt: new Date('2026-09-14T21:00:00.000Z'), endsAt: null })
    as('admin-gmim')
    const body = await (await get('GMIM', asked)).json()
    expect(body.donemAcik).toBe(true)
    expect(body.aralik.from).toBe('2026-09-15')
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

describe('without the new parameters', () => {
  it('answers as before: no similarity fields', async () => {
    as('admin-gmim')
    const body = await (await get('GMIM', 'assistantId=peer-gmim')).json()
    expect(body).not.toHaveProperty('donemAcik')
    expect(body.items[0]).not.toHaveProperty('benzer')
  })
})
