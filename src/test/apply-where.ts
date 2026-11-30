// An in-memory stand-in for the Prisma client, read-only: route tests run the real query arguments
// (`where`, `select`/`include`, `orderBy`, `take`) against fixture tables, so a test sees exactly the
// rows and fields a route would send. Any write method is missing on purpose and fails the test.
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

const OPERATORS = new Set(['equals', 'in', 'notIn', 'not', 'lt', 'lte', 'gt', 'gte', 'startsWith', 'endsWith', 'contains', 'mode', 'some', 'every', 'none', 'is', 'isNot'])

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
    if ('is' in f) return value !== null && applyWhere(tables, target, value, f.is as Row)
    if ('isNot' in f) return value === null || !applyWhere(tables, target, value, f.isNot as Row)
    return value !== null && applyWhere(tables, target, value, f)
  })
}

function sortRows(rows: Row[], orderBy: unknown): Row[] {
  const keys = ([] as Row[]).concat((orderBy as Row) ?? []).flatMap((entry) => Object.entries(entry))
    .filter(([, direction]) => direction === 'asc' || direction === 'desc')
  return [...rows].sort((a, b) => {
    for (const [key, direction] of keys) {
      const x = comparable(a[key]) as number
      const y = comparable(b[key]) as number
      if (x === y) continue
      const order = x < y ? -1 : 1
      return direction === 'asc' ? order : -order
    }
    return 0
  })
}

function query(tables: Tables, model: string, args: Args = {}): Row[] {
  const rows = sortRows((tables[model] ?? []).filter((row) => applyWhere(tables, model, row, args.where)), args.orderBy)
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
      const rows = sortRows(value.filter((item) => applyWhere(tables, target, item, inner?.where)), inner?.orderBy)
      hydrated[name] = rows.slice(0, inner?.take).map((item) => shape(tables, target, item, inner))
    } else {
      hydrated[name] = value === null ? null : shape(tables, target, value, inner)
    }
  }
  const projected = project(hydrated, args)
  // project() drops empty relation lists and null relations it cannot tell from scalars; Prisma returns them.
  for (const name of Object.keys(wanted)) if (relations[model]?.[name] && wanted[name] && !(name in projected)) projected[name] = hydrated[name]
  return projected
}

export function createFakeDb(tables: Tables) {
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
    count: async (args?: Args) => query(tables, name, { where: args?.where }).length,
    groupBy: async (args: Args & { by: string[]; _sum?: Record<string, boolean> }) => {
      const groups = new Map<string, Row[]>()
      for (const row of query(tables, name, { where: args.where })) {
        const key = JSON.stringify(args.by.map((field) => row[field]))
        groups.set(key, [...(groups.get(key) ?? []), row])
      }
      return [...groups.values()].map((rows) => ({
        ...Object.fromEntries(args.by.map((field) => [field, rows[0][field]])),
        _sum: Object.fromEntries(Object.keys(args._sum ?? {}).map((field) => [field, rows.reduce((sum, row) => sum + (row[field] as number), 0)])),
      }))
    },
  })
  return Object.fromEntries(Object.keys(relations).map((name) => [name, model(name)]))
}
