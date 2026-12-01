// An in-memory stand-in for the Prisma client: route tests run the real query arguments
// (`where`, `select`/`include`, `orderBy`, `take`) against fixture tables, so a test sees exactly the
// rows and fields a route would send. By default it is read-only and any write method is missing on purpose.
// Given a `writes` log, write methods record each call there and answer like Prisma without changing the tables.
import { project } from '@/test/prisma-projection'

type Row = Record<string, unknown>
type Args = { where?: Row; select?: Row; include?: Row; orderBy?: unknown; take?: number; skip?: number }
export type Tables = Record<string, Row[]>

// relation name → [target model, foreign key, cardinality]; 'one' reads row[fk], 'many' reads target[fk] === row.id.
type Relation = [model: string, key: string, kind: 'one' | 'many']
const relations: Record<string, Record<string, Relation>> = {
  researchAssistant: {
    tasks: ['task', 'assistantId', 'many'],
    permanentDuties: ['permanentDuty', 'assistantId', 'many'],
    pendingDutyChanges: ['pendingDutyChange', 'assistantId', 'many'],
    examAssignments: ['examSupervisor', 'assistantId', 'many'],
    weeklySchedule: ['weeklySchedule', 'assistantId', 'many'],
    notifications: ['notification', 'assistantId', 'many'],
    announcements: ['announcement', 'authorId', 'many'],
    announcementComments: ['announcementComment', 'authorId', 'many'],
  },
  task: { assistant: ['researchAssistant', 'assistantId', 'one'], category: ['pointCategory', 'categoryId', 'one'] },
  pointCategory: { tasks: ['task', 'categoryId', 'many'] },
  permanentDuty: { assistant: ['researchAssistant', 'assistantId', 'one'] },
  pendingDutyChange: { assistant: ['researchAssistant', 'assistantId', 'one'] },
  weeklySchedule: { assistant: ['researchAssistant', 'assistantId', 'one'] },
  notification: { assistant: ['researchAssistant', 'assistantId', 'one'] },
  exam: { supervisors: ['examSupervisor', 'examId', 'many'] },
  examSupervisor: { exam: ['exam', 'examId', 'one'], assistant: ['researchAssistant', 'assistantId', 'one'] },
  announcement: { author: ['researchAssistant', 'authorId', 'one'], comments: ['announcementComment', 'announcementId', 'many'] },
  announcementComment: { author: ['researchAssistant', 'authorId', 'one'], announcement: ['announcement', 'announcementId', 'one'] },
}

function isPlainObject(value: unknown): value is Row {
  return typeof value === 'object' && value !== null && !(value instanceof Date) && !Array.isArray(value)
}

function comparable(value: unknown) {
  return value instanceof Date ? value.getTime() : value
}

function related(tables: Tables, model: string, row: Row, name: string): Row | Row[] | null {
  const [target, key, kind] = relations[model][name]
  const rows = tables[target] ?? []
  return kind === 'one' ? rows.find((item) => item.id === row[key]) ?? null : rows.filter((item) => item[key] === row.id)
}

function matchesScalar(value: unknown, filter: unknown): boolean {
  if (!isPlainObject(filter)) return comparable(value) === comparable(filter)
  const insensitive = filter.mode === 'insensitive'
  const text = (input: unknown) => (insensitive ? String(input).toLowerCase() : String(input))
  return Object.entries(filter).every(([op, expected]) => {
    switch (op) {
      case 'equals': return comparable(value) === comparable(expected)
      case 'in': return (expected as unknown[]).some((item) => comparable(item) === comparable(value))
      case 'notIn': return !(expected as unknown[]).some((item) => comparable(item) === comparable(value))
      case 'not': return !matchesScalar(value, expected)
      case 'lt': return value !== null && (comparable(value) as number) < (comparable(expected) as number)
      case 'lte': return value !== null && (comparable(value) as number) <= (comparable(expected) as number)
      case 'gt': return value !== null && (comparable(value) as number) > (comparable(expected) as number)
      case 'gte': return value !== null && (comparable(value) as number) >= (comparable(expected) as number)
      case 'startsWith': return typeof value === 'string' && text(value).startsWith(text(expected))
      case 'endsWith': return typeof value === 'string' && text(value).endsWith(text(expected))
      case 'contains': return typeof value === 'string' && text(value).includes(text(expected))
      case 'mode': return true
      default: throw new Error(`apply-where: unsupported operator ${op}`)
    }
  })
}

// Applies a Prisma `where` to one row: equality, operators, AND/OR/NOT, to-one relation filters and some/every/none.
export function applyWhere(tables: Tables, model: string, row: Row, where: Row | undefined): boolean {
  if (!where) return true
  return Object.entries(where).every(([key, filter]) => {
    if (filter === undefined) return true
    if (key === 'AND') return ([] as Row[]).concat(filter as Row).every((part) => applyWhere(tables, model, row, part))
    if (key === 'OR') return (filter as Row[]).some((part) => applyWhere(tables, model, row, part))
    if (key === 'NOT') return !([] as Row[]).concat(filter as Row).some((part) => applyWhere(tables, model, row, part))
    const relation = relations[model]?.[key]
    if (!relation) return matchesScalar(row[key], filter)
    const target = relation[0]
    const value = related(tables, model, row, key)
    const f = filter as Row
    if (Array.isArray(value)) {
      if ('some' in f) return value.some((item) => applyWhere(tables, target, item, f.some as Row))
      if ('every' in f) return value.every((item) => applyWhere(tables, target, item, f.every as Row))
      if ('none' in f) return !value.some((item) => applyWhere(tables, target, item, f.none as Row))
      throw new Error(`apply-where: list relation ${model}.${key} needs some/every/none`)
    }
    // To-one: `null`/`is: null` means the relation is absent, `isNot: null` that it is present.
    if (filter === null) return value === null
    if ('is' in f) return f.is === null ? value === null : value !== null && applyWhere(tables, target, value, f.is as Row)
    if ('isNot' in f) return f.isNot === null ? value !== null : value === null || !applyWhere(tables, target, value, f.isNot as Row)
    return value !== null && applyWhere(tables, target, value, f)
  })
}

// Supports `{ field: 'asc' | 'desc' }` and a to-one relation's field (`{ assistant: { name: 'asc' } }`), alone or in a list.
// Any other shape throws, so a test never passes on an order the stand-in did not apply.
function sortKeys(tables: Tables, model: string, orderBy: unknown): ((row: Row) => [unknown, 'asc' | 'desc'])[] {
  return ([] as Row[]).concat((orderBy as Row) ?? []).flatMap((entry) => Object.entries(entry).map(([key, direction]) => {
    if (direction === 'asc' || direction === 'desc') return (row: Row) => [row[key], direction] as [unknown, 'asc' | 'desc']
    const relation = relations[model]?.[key]
    if (relation?.[2] === 'one' && isPlainObject(direction)) {
      const [inner] = sortKeys(tables, relation[0], direction)
      return (row: Row) => {
        const target = related(tables, model, row, key) as Row | null
        return target ? inner(target) : [null, inner({})[1]] as [unknown, 'asc' | 'desc']
      }
    }
    throw new Error(`apply-where: unsupported orderBy ${model}.${key}: ${JSON.stringify(direction)}`)
  }))
}

function sortRows(tables: Tables, model: string, rows: Row[], orderBy: unknown): Row[] {
  const keys = sortKeys(tables, model, orderBy)
  return [...rows].sort((a, b) => {
    for (const key of keys) {
      const [left, direction] = key(a)
      const x = comparable(left) as number
      const y = comparable(key(b)[0]) as number
      if (x === y) continue
      const order = x < y ? -1 : 1
      return direction === 'asc' ? order : -order
    }
    return 0
  })
}

function query(tables: Tables, model: string, args: Args = {}): Row[] {
  const rows = sortRows(tables, model, (tables[model] ?? []).filter((row) => applyWhere(tables, model, row, args.where)), args.orderBy)
  return rows.slice(args.skip ?? 0, args.take === undefined ? undefined : (args.skip ?? 0) + args.take)
}

// Attaches only the relations the projection asks for (with their own where/orderBy/take), then lets project() shape it.
function shape(tables: Tables, model: string, row: Row, args?: Args): Row {
  const wanted = args?.select ?? args?.include ?? {}
  const hydrated: Row = { ...row }
  for (const [name, nestedArgs] of Object.entries(wanted)) {
    if (!nestedArgs || !relations[model]?.[name]) continue
    const target = relations[model][name][0]
    const inner = nestedArgs === true ? undefined : (nestedArgs as Args)
    const value = related(tables, model, row, name)
    if (Array.isArray(value)) {
      const rows = sortRows(tables, target, value.filter((item) => applyWhere(tables, target, item, inner?.where)), inner?.orderBy)
      hydrated[name] = rows.slice(0, inner?.take).map((item) => shape(tables, target, item, inner))
    } else {
      hydrated[name] = value === null ? null : shape(tables, target, value, inner)
    }
  }
  const projected = project(hydrated, args)
  // project() drops empty relation lists and null relations it cannot tell from scalars; Prisma returns them.
  for (const name of Object.keys(wanted)) if (relations[model]?.[name] && wanted[name] && !(name in projected)) projected[name] = hydrated[name]
  // `_count: { select: { tasks: true } }` counts the related rows, as Prisma does.
  const count = (wanted as { _count?: { select?: Record<string, boolean> } })._count?.select
  if (count) {
    projected._count = Object.fromEntries(Object.keys(count).filter((name) => count[name] && relations[model]?.[name]).map((name) => {
      const value = related(tables, model, row, name)
      return [name, Array.isArray(value) ? value.length : value ? 1 : 0]
    }))
  }
  return projected
}

export type Write = { model: string; method: string; args: Row }

let created = 0

// Answers a write like Prisma would (the new or changed row, or a count) and records it; the tables stay as they are.
function writeMethods(tables: Tables, name: string, writes: Write[]) {
  const record = (method: string, args: Row) => { writes.push({ model: name, method, args }) }
  const existing = (where: Row) => {
    const row = query(tables, name, { where })[0]
    if (!row) throw new Error(`apply-where: no ${name} row for ${JSON.stringify(where)}`)
    return row
  }
  // Increment/decrement and other operators are not applied; the answer keeps the stored value.
  const plain = (data: Row) => Object.fromEntries(Object.entries(data ?? {}).filter(([, value]) => !isPlainObject(value)))
  return {
    create: async (args: Row) => {
      record('create', args)
      const row = { id: `created-${name}-${++created}`, createdAt: new Date(), updatedAt: new Date(), ...plain(args.data as Row) }
      return shape(tables, name, row, args as Args)
    },
    createMany: async (args: Row) => { record('createMany', args); return { count: ([] as unknown[]).concat(args.data).length } },
    update: async (args: Row) => {
      record('update', args)
      return shape(tables, name, { ...existing(args.where as Row), ...plain(args.data as Row) }, args as Args)
    },
    updateMany: async (args: Row) => { record('updateMany', args); return { count: query(tables, name, { where: args.where as Row }).length } },
    delete: async (args: Row) => { record('delete', args); return shape(tables, name, existing(args.where as Row), args as Args) },
    deleteMany: async (args: Row = {}) => { record('deleteMany', args); return { count: query(tables, name, { where: args.where as Row }).length } },
    upsert: async (args: Row) => {
      record('upsert', args)
      const row = query(tables, name, { where: args.where as Row })[0]
      const next = row ? { ...row, ...plain(args.update as Row) } : { id: `created-${name}-${++created}`, createdAt: new Date(), updatedAt: new Date(), ...plain(args.create as Row) }
      return shape(tables, name, next, args as Args)
    },
  }
}

// Stands in for every Prisma model method signature.
type FakeModel = Record<string, (...args: any[]) => Promise<any>>
type RawClient = {
  $transaction: (work: unknown) => Promise<unknown>
  $queryRaw: (...args: unknown[]) => Promise<unknown>
  $executeRaw: (sql: unknown, ...values: unknown[]) => Promise<number>
  $executeRawUnsafe: (sql: string, ...values: unknown[]) => Promise<number>
  $queryRawUnsafe: (sql: string, ...values: unknown[]) => Promise<unknown[]>
}

export function createFakeDb(tables: Tables): Record<string, FakeModel>
export function createFakeDb(tables: Tables, options: { writes: Write[] }): Record<string, FakeModel> & RawClient
export function createFakeDb(tables: Tables, options: { writes?: Write[] } = {}) {
  const { writes } = options
  const model = (name: string) => ({
    findMany: async (args?: Args) => query(tables, name, args).map((row) => shape(tables, name, row, args)),
    findFirst: async (args?: Args) => {
      const row = query(tables, name, args)[0]
      return row ? shape(tables, name, row, args) : null
    },
    findUnique: async (args: Args) => {
      const row = query(tables, name, { where: args.where })[0]
      return row ? shape(tables, name, row, args) : null
    },
    findUniqueOrThrow: async (args: Args) => {
      const row = query(tables, name, { where: args.where })[0]
      if (!row) throw new Error(`apply-where: no ${name} row for ${JSON.stringify(args.where)}`)
      return shape(tables, name, row, args)
    },
    count: async (args?: Args) => query(tables, name, { where: args?.where }).length,
    groupBy: async (args: Args & { by: string[]; _sum?: Record<string, boolean>; _count?: { _all?: boolean }; _max?: Record<string, boolean> }) => {
      const groups = new Map<string, Row[]>()
      for (const row of query(tables, name, { where: args.where })) {
        const key = JSON.stringify(args.by.map((field) => row[field]))
        groups.set(key, [...(groups.get(key) ?? []), row])
      }
      return [...groups.values()].map((rows) => ({
        ...Object.fromEntries(args.by.map((field) => [field, rows[0][field]])),
        _sum: Object.fromEntries(Object.keys(args._sum ?? {}).map((field) => [field, rows.reduce((sum, row) => sum + (row[field] as number), 0)])),
        ...(args._count ? { _count: { _all: rows.length } } : {}),
        ...(args._max ? { _max: Object.fromEntries(Object.keys(args._max).map((field) => [field, rows.map((row) => row[field] as Date | number).reduce((max, value) => (value.valueOf() > max.valueOf() ? value : max))])) } : {}),
      }))
    },
    ...(writes ? writeMethods(tables, name, writes) : {}),
  })
  const names = new Set([...Object.keys(relations), ...Object.keys(tables)])
  const models: Record<string, FakeModel> = Object.fromEntries([...names].map((name) => [name, model(name)]))
  if (!writes) return models
  // A transaction runs on the same client. `$queryRaw` is the read-only period-column probe; any other raw SQL may
  // write and is recorded, except the advisory lock that only serialises a transaction.
  const rawSql = (sql: unknown) => (Array.isArray(sql) ? sql.join('?') : String(sql))
  const recordRaw = (method: string, sql: unknown, values: unknown[]) => {
    if (!rawSql(sql).includes('pg_advisory_xact_lock')) writes.push({ model: '$raw', method, args: { sql: rawSql(sql), values } })
  }
  const client = Object.assign(models, {
    $transaction: async (work: unknown): Promise<unknown> => (typeof work === 'function' ? work(client) : Promise.all(work as Promise<unknown>[])),
    $queryRaw: async () => [{ exists: false }],
    $executeRaw: async (sql: unknown, ...values: unknown[]) => { recordRaw('$executeRaw', sql, values); return 1 },
    $executeRawUnsafe: async (sql: string, ...values: unknown[]) => { recordRaw('$executeRawUnsafe', sql, values); return 1 },
    $queryRawUnsafe: async (sql: string, ...values: unknown[]) => { recordRaw('$queryRawUnsafe', sql, values); return [] },
  })
  return client
}
