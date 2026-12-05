import type { DashboardData } from '@/features/dashboard/types'
import type { TaskDto } from '@/features/tasks/types'
import type { CalendarExam } from '@/features/calendar/types'
import type { PointPerson, PointsResponse } from '@/features/points/types'
import type { PersonDto } from '@/features/people/types'

// The demo data of docs/design/prototip-brifi.md §4: ten people in the order 1 = lowest points, the tasks and the December exams.
// Totals are written out here on purpose; tests compare screens against these literals, not against code.
export const DEMO_PEOPLE = [
  { id: 'u-emre', name: 'Emre Aydın', points: 8, role: 'user' },
  { id: 'u-mehmet', name: 'Mehmet Kaplan', points: 10, role: 'user' },
  { id: 'user-1', name: 'Can Öztürk', points: 10, role: 'user' },
  { id: 'u-burak', name: 'Burak Demir', points: 10, role: 'user' },
  { id: 'u-selin', name: 'Selin Korkmaz', points: 10, role: 'user' },
  { id: 'u-ayse', name: 'Ayşe Yıldırım', points: 12, role: 'user' },
  { id: 'admin-1', name: 'Zeynep Arslan', points: 13, role: 'admin' },
  { id: 'u-muhammed', name: 'Muhammed Mustafa Abdurrahmanoğulları', points: 13, role: 'user' },
  { id: 'u-elif', name: 'Elif Şahin', points: 15, role: 'user' },
  { id: 'u-deniz', name: 'Deniz Çelik', points: 17, role: 'user' },
] as const
export const DEMO_TOTAL_POINTS = 118
export const DEMO_AVERAGE_POINTS = 12

export const ALL_ROLES = ['user', 'admin', 'baskan', 'dekan'] as const
export const MANAGER_ROLES = ['admin', 'baskan', 'dekan'] as const

const can = DEMO_PEOPLE[2]
const assistant = (person: { id: string; name: string; points: number }) => ({ id: person.id, name: person.name, department: 'GMIM', totalPoints: person.points, isActive: true })
const exam211 = { id: 'exam-211', courseCode: 'GMI 211', courseName: 'Termodinamik I', date: '2026-12-08T00:00:00.000Z', timeSlot: '09:30-11:30', classroom: 'Tuzla Kampüsü, B-204' }

export const GEM_TASK: TaskDto = {
  id: 'task-gem', number: 41, description: 'GEM 312E Gemi Makineleri II final sınavı gözetmenliği, kağıt toplama ve tutanak hazırlığı',
  hoursWorked: '17:30-19:30', date: '2026-12-11T00:00:00.000Z', points: 5, status: 'assigned', source: 'temsilci_assigned', notes: null, rejectionReason: null,
  assistantId: can.id, categoryId: 'cat-gozetmen', createdAt: '2026-11-30T10:00:00.000Z', assistant: assistant(can),
  category: { id: 'cat-gozetmen', name: 'Gözetmenlik, mesai dışı', points: 5 },
}
export const MINUTES_TASK: TaskDto = {
  ...GEM_TASK, id: 'task-tutanak', number: 40, description: 'Bölüm kurulu toplantı tutanağı', points: 2, status: 'approved', date: '2026-11-27T00:00:00.000Z',
  category: { id: 'cat-tutanak', name: 'Tutanak', points: 2 },
}
export const OTHER_TASK: TaskDto = {
  ...GEM_TASK, id: 'task-mudek', number: 39, description: 'MÜDEK öz değerlendirme raporu tablo girişi', points: 4, status: 'pending', assistantId: 'u-ayse',
  assistant: assistant(DEMO_PEOPLE[5]), category: { id: 'cat-rapor', name: 'Rapor', points: 4 },
}
export const REJECTED_TASK: TaskDto = {
  ...GEM_TASK, id: 'task-erasmus', number: 38, status: 'rejected', points: 3, description: 'Erasmus+ değişim programı başvurularının ön değerlendirmesi',
  rejectionReason: 'Ders programımla çakışıyor', assistantId: 'u-ayse', assistant: assistant(DEMO_PEOPLE[5]),
}

export function taskPage(items: TaskDto[]) {
  return { items, page: 1, pageSize: 20, total: items.length, totalPages: 1 }
}

export function exam(overrides: Partial<CalendarExam> = {}): CalendarExam {
  return {
    ...exam211, instructor: 'Dr. Öğr. Üyesi Kaan Aksoy', day: 'Salı', requiredSupervisors: 4, notes: null, categoryId: null, declined: [],
    supervisors: [
      { id: 's-1', assistantId: 'u-emre', assistant: { id: 'u-emre', name: 'Emre Aydın' }, status: 'accepted' },
      { id: 's-2', assistantId: can.id, assistant: { id: can.id, name: can.name }, status: 'pending' },
      { id: 's-3', assistantId: 'u-burak', assistant: { id: 'u-burak', name: 'Burak Demir' }, status: 'accepted' },
    ],
    ...overrides,
  }
}
export const EXAM_GMI_211 = exam()
export const EXAM_MAT_103 = exam({ id: 'exam-103', courseCode: 'MAT 103', courseName: 'Matematik I', date: '2026-12-11T00:00:00.000Z', day: 'Cuma', timeSlot: '09:30-11:30', classroom: 'Tuzla Kampüsü, A-201', supervisors: [
  { id: 's-4', assistantId: 'u-selin', assistant: { id: 'u-selin', name: 'Selin Korkmaz' }, status: 'accepted' },
  { id: 's-5', assistantId: 'u-ayse', assistant: { id: 'u-ayse', name: 'Ayşe Yıldırım' }, status: 'pending' },
  { id: 's-6', assistantId: 'u-elif', assistant: { id: 'u-elif', name: 'Elif Şahin' }, status: 'accepted' },
] })
// What the API returns to Can: only the exams he is on, with only his own supervisor row (ADR-0002).
export const EXAM_GMI_211_FOR_CAN = exam({ supervisors: [EXAM_GMI_211.supervisors[1]], declined: [] })

// The points API as each reader sees it: everyone sees active names, totals and ranks; only the reader's own breakdown (or a manager's, for all) comes with `details`.
// ADR-0025 worked by hand for DEMO_PEOPLE: 118 points over 10 people, equal share 11.8; deviation = total − 11.8.
export const DEMO_FAIR_SHARE = { share: 11.8, departmentPoints: 118, count: 10, periodStart: '2026-11-15' }
const DEMO_DEVIATIONS = [-3.8, -1.8, -1.8, -1.8, -1.8, 0.2, 1.2, 1.2, 3.2, 5.2]
// This period (ADR-0025): Emre has had no task yet; the others' last tasks fall in late November and early December.
const DEMO_PERIOD_COUNTS = [0, 1, 1, 2, 2, 2, 3, 3, 4, 5]
const DEMO_LAST_TASKS = [null, '2026-11-20', '2026-11-24', '2026-11-25', '2026-11-26', '2026-11-27', '2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03']
export function pointsResponse(role: 'user' | 'manager', options: { inactive?: boolean } = {}): PointsResponse {
  const details = (points: number) => ({ approvedTaskCount: 2, approvedPoints: points, averagePoints: points / 2, lastTaskDate: '2026-11-27T00:00:00.000Z', categories: [{ name: 'Gözetmenlik, mesai dışı', points: 5, count: 1 }, { name: 'Tutanak', points: points - 5, count: 1 }] })
  const people: PointPerson[] = DEMO_PEOPLE.map((person, index) => ({
    id: person.id, name: person.name, totalPoints: person.points, isActive: true, role: person.role as 'admin' | 'user',
    isCurrentUser: person.id === (role === 'user' ? 'user-1' : 'none'), rank: index + 1, deviation: DEMO_DEVIATIONS[index],
    periodTaskCount: DEMO_PERIOD_COUNTS[index], lastTaskDate: DEMO_LAST_TASKS[index] && `${DEMO_LAST_TASKS[index]}T00:00:00.000Z`,
    ...(role === 'manager' || person.id === 'user-1' ? { details: details(person.points) } : {}),
  }))
  if (options.inactive && role === 'manager') people.push({ id: 'u-eski', name: 'Hakan Eski', totalPoints: 21, isActive: false, role: 'user', isCurrentUser: false, rank: null })
  return { department: 'GMIM', canViewDetails: role === 'manager', rankedCount: 10, fairShare: DEMO_FAIR_SHARE, people }
}

// The inbox (brief §4 demo): Can's GEM 312E supervision waits with one more job behind it; Zeynep's focus is GMI 211 short of a supervisor.
const update = (id: string, description: string, status: 'approved' | 'rejected', points: number, updatedAt: string, assistantName: string, origin: 'assignment' | 'report' = 'report') =>
  ({ id, description, status, origin, points, updatedAt, assistantName })
export const dashboardAssistant: DashboardData = {
  kind: 'assistant',
  focus: { id: 'task-gem', description: GEM_TASK.description, points: 5, category: 'Gözetmenlik', date: GEM_TASK.date, timeSlot: '17:30-19:30', place: 'Tuzla Kampüsü B-204' },
  moreCount: 1,
  recent: [
    update('task-lab', 'Laboratuvar dersi saat çizelgesi düzenleme', 'approved', 2, '2026-11-28T09:00:00.000Z', 'Can Öztürk'),
    update('task-gmi105', 'GMI 105 Teknik Resim sınavı gözetmenliği', 'approved', 3, '2026-11-28T08:00:00.000Z', 'Can Öztürk', 'assignment'),
  ],
}
export const dashboardManager: DashboardData = {
  kind: 'manager',
  focus: { kind: 'exam', id: exam211.id, courseCode: exam211.courseCode, courseName: exam211.courseName, date: exam211.date, timeSlot: exam211.timeSlot, place: 'Tuzla Kampüsü A-101', requiredSupervisors: 4, supervisorCount: 3 },
  moreCount: 1,
  recent: [
    update('task-mat103', 'MAT 103 Matematik I sınavı gözetmenliği', 'rejected', 3, '2026-11-30T12:00:00.000Z', 'Elif Şahin', 'assignment'),
    update('task-gmi105', 'GMI 105 Teknik Resim sınavı gözetmenliği', 'approved', 3, '2026-11-28T08:00:00.000Z', 'Can Öztürk', 'assignment'),
  ],
  ranking: DEMO_PEOPLE.slice(0, 5).map((person, index) => ({ id: person.id, name: person.name, totalPoints: person.points, rank: index + 1 })),
}
export const dashboardApproval: DashboardData = {
  ...dashboardManager,
  focus: { kind: 'approval', id: 'task-yeterlik', description: 'Doktora yeterlik sınavı tutanağı', points: 2, category: 'Tutanak', date: '2026-11-25T00:00:00.000Z', assistant: { id: 'u-elif', name: 'Elif Şahin' }, reviewerSetsPoints: false },
  moreCount: 4,
}

export function person(id: string, name: string, role: string, overrides: Partial<PersonDto> = {}): PersonDto {
  return { id, name, email: `${id}@example.test`, faculty: 'DZ', department: 'GMIM', role, isActive: true, permanentDuties: [], ...overrides }
}
