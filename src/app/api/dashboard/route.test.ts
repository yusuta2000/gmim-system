import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createFakeDb, type Tables } from '@/test/apply-where'

// The inbox route runs its real queries against these tables (apply-where), so a test sees what reaches the screen.
const tables = vi.hoisted((): Tables => ({}))
vi.mock('@/lib/db', () => ({ db: createFakeDb(tables) }))

vi.mock('@/lib/auth/session', () => ({
  requireSession: vi.fn(),
  UnauthenticatedError: class UnauthenticatedError extends Error {},
}))

import { requireSession } from '@/lib/auth/session'
import { GET } from '@/app/api/dashboard/route'

const session = requireSession as unknown as ReturnType<typeof vi.fn>
const day = (iso: string) => new Date(`${iso}T00:00:00.000Z`)
const at = (iso: string) => new Date(iso)

// Brief §4 demo totals, given in a scrambled order: the rank must come from the points, not the row order.
const demoPeople = [
  ['deniz', 'Deniz Çelik', 17, 10], ['can', 'Can Öztürk', 10, 3], ['emre', 'Emre Aydın', 8, 1], ['selin', 'Selin Korkmaz', 10, 5],
  ['mehmet', 'Mehmet Kaplan', 10, 2], ['burak', 'Burak Demir', 10, 4], ['ayse', 'Ayşe Yıldırım', 12, 6],
] as const

function person(id: string, name: string, totalPoints: number, order: number, extra: Record<string, unknown> = {}) {
  return {
    id, name, totalPoints, order, role: 'user', department: 'GMIM', isActive: true, faculty: 'DZ',
    email: `${id}@example.test`, phone: `0555 000 ${order}`, password: 'x', passwordHash: 'x',
    createdAt: at('2026-09-01T00:00:00Z'), updatedAt: at('2026-09-01T00:00:00Z'), ...extra,
  }
}

let taskNumber = 0
function task(id: string, assistantId: string, fields: Record<string, unknown>) {
  return {
    id, number: ++taskNumber, description: id, hoursWorked: null, date: day('2026-11-20'), points: 2, status: 'approved',
    source: 'external', assignedBy: null, notes: null, categoryId: null, assistantId,
    createdAt: at('2026-11-20T08:00:00Z'), updatedAt: at('2026-11-20T08:00:00Z'), ...fields,
  }
}

function exam(id: string, fields: Record<string, unknown>) {
  return {
    id, courseCode: 'GMI 211', courseName: 'Termodinamik I', instructor: 'Hoca', date: day('2026-12-08'), day: 'Salı',
    timeSlot: '09:30-11:30', department: 'GMIM', classroom: 'Tuzla Kampüsü A-101', requiredSupervisors: 4, notes: null,
    createdAt: at('2026-11-01T00:00:00Z'), updatedAt: at('2026-11-01T00:00:00Z'), ...fields,
  }
}

const supervisors = (examId: string, ...assistantIds: string[]) =>
  assistantIds.map((assistantId) => ({ id: `${examId}-${assistantId}`, examId, assistantId, status: 'accepted', createdAt: at('2026-11-01T00:00:00Z') }))

function setTables(next: Tables) {
  for (const key of Object.keys(tables)) delete tables[key]
  Object.assign(tables, { researchAssistant: [], task: [], pointCategory: [], exam: [], examSupervisor: [], ...next })
}

const get = async (query = '') => {
  const response = await GET(new Request(`http://localhost/api/dashboard${query}`))
  return { status: response.status, data: await response.json() }
}

const user = { id: 'can', name: 'Can Öztürk', role: 'user', department: 'GMIM' }
const admin = { id: 'zeynep', name: 'Zeynep Arslan', role: 'admin', department: 'GMIM' }

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(at('2026-12-01T09:00:00Z'))
  setTables({
    researchAssistant: [
      ...demoPeople.map(([id, name, points, order]) => person(id, name, points, order)),
      person('zeynep', 'Zeynep Arslan', 13, 7, { role: 'admin' }),
      person('duim-1', 'Başka Bölüm', 1, 1, { department: 'DUIM' }),
    ],
    pointCategory: [
      { id: 'cat-gozetmen', name: 'Gözetmenlik (mesai dışı)', points: 5, description: null, isActive: true, createdAt: at('2026-09-01T00:00:00Z'), updatedAt: at('2026-09-01T00:00:00Z') },
      { id: 'cat-tutanak', name: 'Tutanak', points: 2, description: null, isActive: true, createdAt: at('2026-09-01T00:00:00Z'), updatedAt: at('2026-09-01T00:00:00Z') },
    ],
  })
})

afterEach(() => {
  vi.useRealTimers()
})

describe('inbox for an Ar.Gör', () => {
  it("picks the user's earliest assigned task as focus", async () => {
    session.mockResolvedValue(user)
    tables.exam.push(exam('exam-gem', { courseCode: 'GEM 312E', courseName: 'Gemi Makineleri II', date: day('2026-12-11'), timeSlot: '17:30-19:30', classroom: 'Tuzla Kampüsü B-204' }))
    tables.task.push(
      task('later', 'can', { description: 'Bölüm kurulu toplantı tutanağı', status: 'assigned', date: day('2026-12-15'), categoryId: 'cat-tutanak' }),
      task('gem', 'can', {
        description: 'GEM 312E Gemi Makineleri II final sınavı gözetmenliği, kağıt toplama ve tutanak hazırlığı',
        status: 'assigned', date: day('2026-12-11'), points: 5, categoryId: 'cat-gozetmen', source: 'auto_assigned', notes: '[SINAV] exam-gem',
      }),
      // Someone else's earlier job never becomes this user's focus.
      task('peer-early', 'emre', { status: 'assigned', date: day('2026-12-02') }),
    )

    const { status, data } = await get()

    expect(status).toBe(200)
    expect(data.kind).toBe('assistant')
    expect(data.focus).toEqual({
      id: 'gem',
      description: 'GEM 312E Gemi Makineleri II final sınavı gözetmenliği, kağıt toplama ve tutanak hazırlığı',
      points: 5,
      category: 'Gözetmenlik (mesai dışı)',
      date: '2026-12-11T00:00:00.000Z',
      timeSlot: '17:30-19:30',
      place: 'Tuzla Kampüsü B-204',
    })
  })

  it('counts the other waiting tasks', async () => {
    session.mockResolvedValue(user)
    tables.task.push(
      task('a', 'can', { status: 'assigned', date: day('2026-12-03') }),
      task('b', 'can', { status: 'assigned', date: day('2026-12-04') }),
      task('c', 'can', { status: 'assigned', date: day('2026-12-05') }),
      task('peer', 'emre', { status: 'assigned' }),
    )

    const { data } = await get()

    expect(data.focus.id).toBe('a')
    expect(data.moreCount).toBe(2)
  })

  it('has no focus when nothing waits for the user', async () => {
    session.mockResolvedValue(user)
    tables.task.push(task('done', 'can', { status: 'approved' }))

    const { data } = await get()

    expect(data.focus).toBeNull()
    expect(data.moreCount).toBe(0)
  })

  it('does not take the exam of a note the user wrote on a reported task', async () => {
    // Only addSupervisor writes a real supervision task (source auto_assigned); a hand-written marker links nothing.
    session.mockResolvedValue(user)
    tables.exam.push(exam('exam-peer', { classroom: 'Gizli Salon' }))
    tables.task.push(task('fake', 'can', { status: 'assigned', source: 'external', notes: '[SINAV] exam-peer' }))

    const { data } = await get()

    expect(data.focus).toEqual(expect.objectContaining({ id: 'fake', timeSlot: null, place: null }))
  })

  it('lists the latest finished updates of the user only, newest first', async () => {
    session.mockResolvedValue(user)
    tables.task.push(
      task('old', 'can', { status: 'approved', updatedAt: at('2026-11-24T10:00:00Z') }),
      task('accepted', 'can', { status: 'approved', source: 'auto_assigned', points: 5, updatedAt: at('2026-12-01T08:00:00Z') }),
      task('refused', 'can', { status: 'rejected', updatedAt: at('2026-11-28T10:00:00Z') }),
      task('waiting', 'can', { status: 'assigned', updatedAt: at('2026-12-01T08:30:00Z') }),
      task('reported', 'can', { status: 'pending', updatedAt: at('2026-12-01T08:40:00Z') }),
      task('peer', 'emre', { status: 'approved', updatedAt: at('2026-12-01T08:50:00Z') }),
    )

    const { data } = await get()

    expect(data.recent).toEqual([
      { id: 'accepted', description: 'accepted', status: 'approved', origin: 'assignment', points: 5, updatedAt: '2026-12-01T08:00:00.000Z', assistantName: 'Can Öztürk' },
      { id: 'refused', description: 'refused', status: 'rejected', origin: 'report', points: 2, updatedAt: '2026-11-28T10:00:00.000Z', assistantName: 'Can Öztürk' },
      { id: 'old', description: 'old', status: 'approved', origin: 'report', points: 2, updatedAt: '2026-11-24T10:00:00.000Z', assistantName: 'Can Öztürk' },
    ])
  })

  it('never answers an Ar.Gör with manager data', async () => {
    session.mockResolvedValue(user)
    tables.exam.push(exam('exam-gap', {}))
    tables.task.push(task('peer-pending', 'emre', { status: 'pending' }))

    const { data } = await get()

    expect(data.kind).toBe('assistant')
    expect(data).not.toHaveProperty('ranking')
    expect(JSON.stringify(data)).not.toContain('exam-gap')
    expect(JSON.stringify(data)).not.toContain('peer-pending')
  })
})

describe('inbox for a manager', () => {
  it('puts the nearest exam that misses a supervisor in focus', async () => {
    session.mockResolvedValue(admin)
    tables.exam.push(
      exam('exam-211', {}),
      exam('exam-103', { courseCode: 'MAT 103', courseName: 'Matematik I', date: day('2026-12-11') }),
      exam('exam-full', { date: day('2026-12-02'), requiredSupervisors: 1 }),
      exam('exam-past', { date: day('2026-11-20') }),
      exam('exam-duim', { date: day('2026-12-02'), department: 'DUIM' }),
    )
    tables.examSupervisor.push(...supervisors('exam-211', 'can', 'emre', 'ayse'), ...supervisors('exam-103', 'selin'), ...supervisors('exam-full', 'burak'))
    tables.task.push(task('pending', 'emre', { status: 'pending' }))

    const { data } = await get('?department=GMIM')

    expect(data.kind).toBe('manager')
    expect(data.focus).toEqual({
      kind: 'exam', id: 'exam-211', courseCode: 'GMI 211', courseName: 'Termodinamik I', date: '2026-12-08T00:00:00.000Z',
      timeSlot: '09:30-11:30', place: 'Tuzla Kampüsü A-101', requiredSupervisors: 4, supervisorCount: 3,
    })
    expect(data.moreCount).toBe(1)
  })

  it("keeps an exam held today in focus", async () => {
    session.mockResolvedValue(admin)
    tables.exam.push(exam('exam-today', { date: day('2026-12-01') }))

    const { data } = await get()

    expect(data.focus).toEqual(expect.objectContaining({ kind: 'exam', id: 'exam-today' }))
  })

  it('puts the oldest pending approval in focus when every exam has its supervisors', async () => {
    session.mockResolvedValue(admin)
    tables.task.push(
      task('newer', 'emre', { status: 'pending', createdAt: at('2026-11-30T10:00:00Z') }),
      task('oldest', 'ayse', { description: 'Doktora yeterlik sınavı tutanağı', status: 'pending', categoryId: 'cat-tutanak', date: day('2026-11-25'), createdAt: at('2026-11-25T10:00:00Z') }),
      task('duim', 'duim-1', { status: 'pending', createdAt: at('2026-11-01T10:00:00Z') }),
    )

    const { data } = await get()

    expect(data.focus).toEqual({
      kind: 'approval', id: 'oldest', description: 'Doktora yeterlik sınavı tutanağı', points: 2, category: 'Tutanak',
      date: '2026-11-25T00:00:00.000Z', assistant: { id: 'ayse', name: 'Ayşe Yıldırım' }, reviewerSetsPoints: false,
    })
    expect(data.moreCount).toBe(1)
  })

  it('marks a pending report without a category or points for the reviewer to score', async () => {
    session.mockResolvedValue(admin)
    tables.task.push(task('free', 'emre', { status: 'pending', points: 0, categoryId: null }))

    const { data } = await get()

    expect(data.focus).toEqual(expect.objectContaining({ id: 'free', reviewerSetsPoints: true }))
  })

  it('offers a pending report with a category and zero points for a decision', async () => {
    session.mockResolvedValue(admin)
    tables.task.push(task('zero', 'emre', { status: 'pending', points: 0, categoryId: 'cat-tutanak' }))

    const { data } = await get()

    expect(data.focus).toMatchObject({ kind: 'approval', id: 'zero', points: 0, category: 'Tutanak', reviewerSetsPoints: false })
  })

  it('lists ranks ascending, five people', async () => {
    session.mockResolvedValue(admin)

    const { data } = await get()

    expect(data.ranking).toEqual([
      { id: 'emre', name: 'Emre Aydın', totalPoints: 8, rank: 1 },
      { id: 'mehmet', name: 'Mehmet Kaplan', totalPoints: 10, rank: 2 },
      { id: 'can', name: 'Can Öztürk', totalPoints: 10, rank: 3 },
      { id: 'burak', name: 'Burak Demir', totalPoints: 10, rank: 4 },
      { id: 'selin', name: 'Selin Korkmaz', totalPoints: 10, rank: 5 },
    ])
  })

  it('returns no contact fields to the manager list', async () => {
    session.mockResolvedValue(admin)
    tables.task.push(task('done', 'emre', { status: 'approved' }), task('wait', 'ayse', { status: 'pending' }))

    const { data } = await get()
    const text = JSON.stringify(data)

    for (const row of tables.researchAssistant) {
      expect(text).not.toContain(row.email as string)
      expect(text).not.toContain(row.phone as string)
    }
    expect(text).not.toMatch(/password/i)
    expect(data.recent).toEqual([expect.objectContaining({ id: 'done', assistantName: 'Emre Aydın' })])
  })

  it('lists the department only', async () => {
    session.mockResolvedValue(admin)
    tables.task.push(task('duim-done', 'duim-1', { status: 'approved' }))

    const { data } = await get()

    expect(data.recent).toEqual([])
    expect(data.ranking.map((row: { id: string }) => row.id)).not.toContain('duim-1')
  })

  it('rejects a cross-department request', async () => {
    session.mockResolvedValue(admin)

    const { status } = await get('?department=DUIM')

    expect(status).toBe(403)
  })
})
