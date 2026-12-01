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
export function pointsResponse(role: 'user' | 'manager', options: { inactive?: boolean } = {}): PointsResponse {
  const details = (points: number) => ({ approvedTaskCount: 2, approvedPoints: points, averagePoints: points / 2, lastTaskDate: '2026-11-27T00:00:00.000Z', categories: [{ name: 'Gözetmenlik, mesai dışı', points: 5, count: 1 }, { name: 'Tutanak', points: points - 5, count: 1 }] })
  const people: PointPerson[] = DEMO_PEOPLE.map((person, index) => ({
    id: person.id, name: person.name, totalPoints: person.points, isActive: true, role: person.role as 'admin' | 'user',
    isCurrentUser: person.id === (role === 'user' ? 'user-1' : 'none'), rank: index + 1,
    ...(role === 'manager' || person.id === 'user-1' ? { details: details(person.points) } : {}),
  }))
  if (options.inactive && role === 'manager') people.push({ id: 'u-eski', name: 'Hakan Eski', totalPoints: 21, isActive: false, role: 'user', isCurrentUser: false, rank: null })
  return { department: 'GMIM', canViewDetails: role === 'manager', rankedCount: 10, people }
}

const dashboardBase = { context: { userName: '', department: 'GMIM' as const, generatedAt: '2026-12-01T09:00:00.000Z' } }
export const dashboardAssistant: DashboardData = {
  kind: 'assistant', context: { ...dashboardBase.context, userName: 'Can Öztürk' },
  priority: { title: '1 görev yanıtınızı bekliyor', description: 'Görevi kabul edin ya da gerekçesiyle reddedin.', href: '/tasks', label: 'Görevlere git', count: 1, tone: 'warning' },
  metrics: [{ label: 'Toplam puan', value: 10, detail: 'Dönem toplamı' }, { label: 'Sıranız', value: '3 / 10', detail: 'Yeni görev önceliği' }, { label: 'Bekleyen görev', value: 1, detail: 'Yanıtınız bekleniyor' }, { label: 'Onaylı görev', value: 2, detail: 'Bu dönem' }],
  recentTasks: [{ id: 'task-gem', description: GEM_TASK.description, status: 'assigned', date: GEM_TASK.date, points: 5, assistantName: 'Can Öztürk' }],
  ranking: [], upcomingExams: [{ id: 'exam-211', courseCode: 'GMI 211', date: '2026-12-08T00:00:00.000Z', supervisorGap: 0 }],
}
export const dashboardManager: DashboardData = {
  kind: 'manager', context: { ...dashboardBase.context, userName: 'Zeynep Arslan' },
  priority: { title: '2 görev onayınızı bekliyor', description: 'Bekleyen görevleri inceleyin.', href: '/management/approvals', label: 'Onaylara git', count: 2, tone: 'warning' },
  metrics: [{ label: 'Aktif kişi', value: 10, detail: 'Araştırma görevlisi' }, { label: 'Onay bekleyen', value: 2, detail: 'Görev' }, { label: 'Eksik gözetmen', value: 2, detail: 'Yaklaşan sınavlar' }, { label: 'Toplam puan', value: 118, detail: 'Aktif kişiler' }],
  recentTasks: [{ id: 'task-mudek', description: OTHER_TASK.description, status: 'pending', date: OTHER_TASK.date, points: 4, assistantName: 'Ayşe Yıldırım' }],
  ranking: DEMO_PEOPLE.slice(0, 5).map((person, index) => ({ id: person.id, name: person.name, totalPoints: person.points, rank: index + 1 })),
  upcomingExams: [{ id: 'exam-211', courseCode: 'GMI 211', date: '2026-12-08T00:00:00.000Z', supervisorGap: 1 }, { id: 'exam-103', courseCode: 'MAT 103', date: '2026-12-11T00:00:00.000Z', supervisorGap: 1 }],
}

export function person(id: string, name: string, role: string, overrides: Partial<PersonDto> = {}): PersonDto {
  return { id, name, email: `${id}@example.test`, faculty: 'DZ', department: 'GMIM', role, isActive: true, permanentDuties: [], ...overrides }
}
