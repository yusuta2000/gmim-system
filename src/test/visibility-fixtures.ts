// Fixture database for the visibility matrix (ADR-0002). Every row carries every column, including the
// secret and contact columns, so a route that forgets a `select` or a `where` shows it in its response.
// Two departments with the same shape: a user, a colleague, a passive person, a Temsilci and a Bölüm Başkanı
// each; one Dekan (stored in GMIM, sees both). Exam dates are far in the future so "upcoming" filters keep them.
import type { SessionUser } from '@/lib/auth/session-repository'
import type { Tables } from '@/test/apply-where'

type Department = SessionUser['department']
type Row = Record<string, unknown>

const created = new Date('2025-01-01T00:00:00.000Z')

function person(id: string, name: string, role: string, department: Department, extra: Row = {}): Row {
  return {
    id, name, role, department, faculty: 'DZ',
    email: `${id}@example.test`, phone: `555-${id}`,
    password: `plain-${id}`, passwordHash: `hash-${id}`,
    totalPoints: 10, order: 1, isActive: true, createdAt: created, updatedAt: created,
    ...extra,
  }
}

function departmentPeople(d: Department, prefix: string): Row[] {
  return [
    person(`user-${prefix}`, `${d} Ar.Gör Bir`, 'user', d, { totalPoints: 10, order: 1 }),
    person(`peer-${prefix}`, `${d} Ar.Gör İki`, 'user', d, { totalPoints: 20, order: 2 }),
    person(`passive-${prefix}`, `${d} Pasif Kişi`, 'user', d, { totalPoints: 5, order: 3, isActive: false }),
    person(`admin-${prefix}`, `${d} Temsilci`, 'admin', d, { totalPoints: 15, order: 4 }),
    person(`baskan-${prefix}`, `${d} Başkan`, 'baskan', d, { totalPoints: 0, order: 5 }),
  ]
}

function task(id: string, assistantId: string, extra: Row = {}): Row {
  return {
    id, number: 1, description: `Görev ${id}`, hoursWorked: null, date: new Date('2026-11-10T00:00:00.000Z'),
    points: 4, status: 'approved', source: 'external', assignedBy: null, notes: `not ${id}`,
    createdAt: created, updatedAt: created, assistantId, categoryId: 'cat-general',
    ...extra,
  }
}

function departmentTasks(d: Department, p: string): Row[] {
  const shared = `exam-shared-${p}`
  const peerOnly = `exam-peer-${p}`
  return [
    task(`task-user-${p}`, `user-${p}`, { notes: `kendi notu\n\n[RET_SEBEBI]\nkendi gerekçesi` }),
    task(`task-user-pending-${p}`, `user-${p}`, { status: 'pending', categoryId: null }),
    task(`task-user-sup-${p}`, `user-${p}`, { status: 'assigned', source: 'auto_assigned', assignedBy: `admin-${p}`, notes: `[SINAV] ${shared}`, categoryId: 'cat-exam' }),
    task(`task-peer-${p}`, `peer-${p}`, { notes: `meslektaş özel notu ${p}` }),
    task(`task-peer-pending-${p}`, `peer-${p}`, { status: 'pending' }),
    task(`task-peer-sup-${p}`, `peer-${p}`, { source: 'auto_assigned', assignedBy: `admin-${p}`, notes: `[SINAV] ${shared}`, categoryId: 'cat-exam' }),
    task(`task-peer-sup2-${p}`, `peer-${p}`, { status: 'assigned', source: 'auto_assigned', assignedBy: `admin-${p}`, notes: `[SINAV] ${peerOnly}`, categoryId: 'cat-exam' }),
    task(`task-passive-${p}`, `passive-${p}`, { points: 7 }),
    task(`task-passive-declined-${p}`, `passive-${p}`, { status: 'rejected', source: 'auto_assigned', notes: `[SINAV] ${peerOnly}\n\n[RET_SEBEBI]\nraporlu`, categoryId: 'cat-exam' }),
    task(`task-admin-${p}`, `admin-${p}`),
  ]
}

function exam(id: string, d: Department, extra: Row = {}): Row {
  return {
    id, courseCode: `${d} 101`, courseName: `Ders ${id}`, instructor: `Hoca ${id}`,
    date: new Date('2099-01-15T00:00:00.000Z'), day: 'Perşembe', timeSlot: '09:30-11:30', department: d,
    classroom: 'D-101', requiredSupervisors: 3, notes: `Sınav notu ${id}`, createdAt: created, updatedAt: created,
    ...extra,
  }
}

const departments: [Department, string][] = [['GMIM', 'gmim'], ['DUIM', 'duim']]

export const visibilityTables: Tables = {
  researchAssistant: [
    ...departments.flatMap(([d, p]) => departmentPeople(d, p)),
    person('dekan', 'Fakülte Dekanı', 'dekan', 'GMIM', { totalPoints: 0, order: 0 }),
  ],
  pointCategory: [
    { id: 'cat-general', name: 'Genel görev', points: 4, description: null, isActive: true, createdAt: created, updatedAt: created },
    { id: 'cat-exam', name: 'Gözetmenlik (1 sınav)', points: 4, description: 'Sınav başına', isActive: true, createdAt: created, updatedAt: created },
  ],
  task: departments.flatMap(([d, p]) => departmentTasks(d, p)),
  // E2 bilet 03: the period table (empty: no open period) and one Dönem Yönetimi action per department, before every
  // fixture task (10 Nov 2026), so "this period" covers all of them.
  academicPeriod: [],
  importLog: departments.map(([d, p]) => ({
    id: `log-period-${p}`, fileName: `period:${d}:reset:admin-${p}`, fileType: 'audit', recordCount: 3, status: 'completed',
    error: JSON.stringify({ action: 'reset', department: d, requesterId: `admin-${p}`, affected: 3 }), createdAt: new Date('2026-11-01T09:00:00.000Z'),
  })),
  exam: departments.flatMap(([d, p]) => [
    exam(`exam-shared-${p}`, d),
    exam(`exam-peer-${p}`, d),
    exam(`exam-empty-${p}`, d),
  ]),
  examSupervisor: departments.flatMap(([, p]) => [
    { id: `sup-user-${p}`, examId: `exam-shared-${p}`, assistantId: `user-${p}`, createdAt: created },
    { id: `sup-peer-${p}`, examId: `exam-shared-${p}`, assistantId: `peer-${p}`, createdAt: created },
    { id: `sup-peer2-${p}`, examId: `exam-peer-${p}`, assistantId: `peer-${p}`, createdAt: created },
  ]),
  notification: departments.flatMap(([, p]) => ['user', 'peer', 'admin'].map((who) => ({
    id: `note-${who}-${p}`, title: 'Bildirim', message: `Mesaj ${who}`, type: 'info', isRead: false,
    relatedId: `task-${who}-${p}`, createdAt: created, assistantId: `${who}-${p}`,
  }))),
  announcement: departments.map(([d, p]) => ({
    id: `ann-${p}`, title: `${d} duyurusu`, content: 'İçerik', department: d, createdAt: created, updatedAt: created, authorId: `admin-${p}`,
  })),
  announcementComment: departments.map(([, p]) => ({
    id: `comment-${p}`, content: 'Yorum', createdAt: created, announcementId: `ann-${p}`, authorId: `peer-${p}`,
  })),
  permanentDuty: departments.map(([, p]) => ({
    id: `duty-peer-${p}`, name: 'Laboratuvar sorumlusu', description: 'Daimi görev', order: 0, createdAt: created, updatedAt: created, assistantId: `peer-${p}`,
  })),
  pendingDutyChange: departments.map(([, p]) => ({
    id: `change-peer-${p}`, changeType: 'add', dutyName: 'Web sitesi', description: null, status: 'pending',
    createdAt: created, updatedAt: created, assistantId: `peer-${p}`, dutyId: null, submittedBy: `peer-${p}`,
  })),
  weeklySchedule: departments.flatMap(([, p]) => ['user', 'peer'].map((who) => ({
    id: `schedule-${who}-${p}`, dayOfWeek: 1, timeSlot: '09:30-11:30', description: `Ders ${who}`,
    createdAt: created, updatedAt: created, assistantId: `${who}-${p}`,
  }))),
}

export type Actor = { key: string; user: SessionUser & { name: string } }

function actor(id: string): Actor {
  const row = visibilityTables.researchAssistant.find((item) => item.id === id)!
  return { key: id, user: { id, name: row.name as string, role: row.role as SessionUser['role'], department: row.department as Department } }
}

// The signed-in accounts of the matrix: every role in both departments, and the single Dekan.
export const actors: Actor[] = ['user-gmim', 'user-duim', 'admin-gmim', 'admin-duim', 'baskan-gmim', 'baskan-duim', 'dekan'].map(actor)

// Which department a fixture row belongs to (people by their column, everything else through its owner or exam).
export function departmentOfId(id: string): Department | null {
  if (id === 'dekan') return null
  if (id.endsWith('-gmim')) return 'GMIM'
  if (id.endsWith('-duim')) return 'DUIM'
  return null
}

// Every string in the fixture that only a manager may receive about someone else.
export function contactOf(id: string): string[] {
  const row = visibilityTables.researchAssistant.find((item) => item.id === id)!
  return [row.email as string, row.phone as string]
}

export const secretValues = visibilityTables.researchAssistant.flatMap((row) => [row.password as string, row.passwordHash as string])
