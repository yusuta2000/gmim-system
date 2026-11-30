// Shapes a full database row the way Prisma does for `include`/`select`, so route tests can
// check what actually reaches the response instead of asserting on query arguments.
type Row = Record<string, unknown>
type Projection = { include?: Record<string, unknown>; select?: Record<string, unknown> } | undefined

function isRelation(value: unknown): boolean {
  if (Array.isArray(value)) return value.length > 0 && isRelation(value[0])
  return typeof value === 'object' && value !== null && !(value instanceof Date)
}

function nested(value: unknown, args: unknown): unknown {
  const shape = args === true ? undefined : (args as Projection)
  return Array.isArray(value) ? value.map((item) => project(item as Row, shape)) : project(value as Row, shape)
}

export function project<T extends Row>(row: T, args?: Projection): Row {
  const out: Row = {}
  if (args?.select) {
    for (const [key, value] of Object.entries(args.select)) {
      if (!value || !(key in row)) continue
      out[key] = isRelation(row[key]) ? nested(row[key], value) : row[key]
    }
    return out
  }
  for (const [key, value] of Object.entries(row)) {
    if (!isRelation(value)) out[key] = value
    else if (args?.include?.[key]) out[key] = nested(value, args.include[key])
  }
  return out
}

// A research assistant row as stored, including the secret columns no response may carry.
export const storedAssistant = {
  id: 'user-1',
  name: 'User One',
  email: 'user1@example.com',
  phone: '5550000000',
  role: 'user',
  department: 'GMIM',
  isActive: true,
  password: 'plain-secret',
  passwordHash: 'hash-secret',
}

export function hasPasswordKey(body: unknown): boolean {
  return /"password(Hash)?"/.test(JSON.stringify(body))
}
