import { describe, expect, it } from 'vitest'
import { createFakeDb, type Write } from '@/test/apply-where'

const db = createFakeDb({
  researchAssistant: [{ id: 'p1', name: 'Bora' }, { id: 'p2', name: 'Ada' }],
  pointCategory: [{ id: 'c1', name: 'Genel' }],
  task: [
    { id: 't1', assistantId: 'p1', categoryId: 'c1' },
    { id: 't2', assistantId: 'p2', categoryId: null },
  ],
})

const ids = (rows: { id?: unknown }[]) => rows.map((row) => row.id)

describe('apply-where stand-in', () => {
  it('reads is: null as a missing to-one relation and isNot: null as a present one', async () => {
    expect(ids(await db.task.findMany({ where: { category: { is: null } } }))).toEqual(['t2'])
    expect(ids(await db.task.findMany({ where: { category: { isNot: null } } }))).toEqual(['t1'])
    expect(ids(await db.task.findMany({ where: { category: null } }))).toEqual(['t2'])
  })

  it("orders by a to-one relation's field", async () => {
    expect(ids(await db.task.findMany({ orderBy: { assistant: { name: 'asc' } } }))).toEqual(['t2', 't1'])
  })

  it('throws on an orderBy shape it cannot apply', async () => {
    await expect(db.task.findMany({ orderBy: { points: { sort: 'asc', nulls: 'last' } } })).rejects.toThrow(/unsupported orderBy/)
  })

  it('records writes, including raw SQL and upsert, without changing the tables', async () => {
    const writes: Write[] = []
    const tables = { task: [{ id: 't1', assistantId: 'p1', points: 1 }] }
    const wdb = createFakeDb(tables, { writes })
    await wdb.$transaction(async () => {
      await wdb.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${'p1'}))`
      await wdb.$executeRaw`UPDATE "Task" SET points = ${2}`
      await wdb.$executeRawUnsafe('DELETE FROM "Task"')
      await wdb.$queryRawUnsafe('DELETE FROM "Task" RETURNING id')
      await wdb.task.upsert({ where: { id: 't1' }, create: { id: 't1' }, update: { points: 3 } })
      expect(await wdb.task.updateMany({ where: { assistantId: 'p1' }, data: { points: 4 } })).toEqual({ count: 1 })
    })
    expect(writes.map((write) => `${write.model}.${write.method}`)).toEqual(['$raw.$executeRaw', '$raw.$executeRawUnsafe', '$raw.$queryRawUnsafe', 'task.upsert', 'task.updateMany'])
    expect(tables.task).toEqual([{ id: 't1', assistantId: 'p1', points: 1 }])
  })
})
