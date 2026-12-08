import { describe, expect, it } from 'vitest'
import {
  BOARD_DAY_HOURS,
  buildBoardDayHours,
  buildCalendarBoard,
  calendarBoardRange,
  slotAvailability,
} from '@/features/calendar/calendar-board'
import type { CalendarExam, CalendarTask, WeeklyScheduleEntry } from '@/features/calendar/types'
import type { PointPerson } from '@/features/points/types'
import { exam } from '@/test/fixtures'

function person(overrides: Partial<PointPerson> & { id: string; name: string }): PointPerson {
  return {
    totalPoints: 10,
    isActive: true,
    role: 'user',
    isCurrentUser: false,
    rank: 1,
    lastTaskDate: null,
    ...overrides,
  }
}

function task(overrides: Partial<CalendarTask> & { id: string; assistantId: string; assistantName?: string }): CalendarTask {
  const { assistantId, assistantName = assistantId, ...rest } = overrides
  return {
    date: '2026-12-08T00:00:00.000Z',
    description: 'Bölüm kurulu tutanağı',
    status: 'approved',
    points: 2,
    source: 'temsilci_assigned',
    assistant: { id: assistantId, name: assistantName },
    category: { id: 'cat-1', name: 'Tutanak' },
    ...rest,
  }
}

function lesson(overrides: Partial<WeeklyScheduleEntry> & { id: string; assistantId: string; dayOfWeek: number; timeSlot: string }): WeeklyScheduleEntry {
  return {
    description: 'Termodinamik Dersi',
    assistant: { id: overrides.assistantId, name: overrides.assistantId },
    ...overrides,
  }
}

describe('calendarBoardRange', () => {
  it('computes 7-day Monday-to-Sunday range for week view', () => {
    // 2026-12-08 is Tuesday
    const range = calendarBoardRange('2026-12-08', 'week')
    expect(range.from).toBe('2026-12-07')
    expect(range.to).toBe('2026-12-13')
    expect(range.days).toHaveLength(7)
    expect(range.days[0]).toBe('2026-12-07')
    expect(range.days[6]).toBe('2026-12-13')
  })

  it('computes 28-day (4-week) range starting Monday of the selected week for month view', () => {
    const range = calendarBoardRange('2026-12-08', 'month')
    expect(range.from).toBe('2026-12-07')
    expect(range.to).toBe('2027-01-03')
    expect(range.days).toHaveLength(28)
  })

  it('computes single-day range for day view', () => {
    const range = calendarBoardRange('2026-12-08', 'day')
    expect(range).toEqual({ from: '2026-12-08', to: '2026-12-08', days: ['2026-12-08'] })
  })
})

describe('buildCalendarBoard — person order and metadata', () => {
  it('keeps active user and admin rows ordered by precomputed rank (never recomputed from points)', () => {
    const people: PointPerson[] = [
      // Deliberately shuffled and with points that would invert order if recomputed
      person({ id: 'u-3', name: 'Cem', role: 'user', rank: 3, totalPoints: 2, lastTaskDate: '2026-12-08T00:00:00.000Z' }),
      person({ id: 'u-pasif', name: 'Pasif Kişi', role: 'user', isActive: false, rank: null, totalPoints: 0 }),
      person({ id: 'a-1', name: 'Zeynep', role: 'admin', rank: 1, totalPoints: 20, lastTaskDate: null }),
      person({ id: 'u-2', name: 'Burak', role: 'user', rank: 2, totalPoints: 12.5, lastTaskDate: '2026-12-05T00:00:00.000Z' }),
    ]

    const board = buildCalendarBoard({
      range: { from: '2026-12-07', to: '2026-12-13' },
      selectedDay: '2026-12-08',
      today: '2026-12-08',
      people,
      exams: [],
      tasks: [],
      schedule: [],
    })

    expect(board.rows.map((row) => ({
      id: row.person.id,
      rank: row.person.rank,
      pointsLabel: row.person.pointsLabel,
      lastTaskLabel: row.person.lastTaskLabel,
    }))).toEqual([
      { id: 'a-1', rank: 1, pointsLabel: '20 puan', lastTaskLabel: 'Görev yok' },
      { id: 'u-2', rank: 2, pointsLabel: '12,5 puan', lastTaskLabel: '3 gün önce' },
      { id: 'u-3', rank: 3, pointsLabel: '2 puan', lastTaskLabel: 'Bugün' },
    ])
  })
})

describe('buildCalendarBoard — cell items, +N overflow, emptiness and range boundaries', () => {
  const people: PointPerson[] = [
    person({ id: 'u-ali', name: 'Ali Yılmaz', rank: 1, totalPoints: 8 }),
    person({ id: 'u-ayse', name: 'Ayşe Kaya', rank: 2, totalPoints: 10 }),
  ]

  it('places exams, all-day tasks, and matching-weekday lessons in cells and caps visibleItems at 2 with +N', () => {
    // 2026-12-08 is Tuesday (weekday 2)
    const exams: CalendarExam[] = [
      exam({
        id: 'ex-1',
        courseCode: 'GMI 211',
        courseName: 'Termodinamik I',
        date: '2026-12-08T00:00:00.000Z',
        timeSlot: '13:00-15:00',
        supervisors: [{ id: 's-1', assistantId: 'u-ali', assistant: { id: 'u-ali', name: 'Ali Yılmaz' }, status: 'pending' }],
        declined: [{ id: 'u-ayse', name: 'Ayşe Kaya' }],
      }),
      exam({
        id: 'ex-2',
        courseCode: 'MAT 103',
        courseName: 'Matematik I',
        date: '2026-12-08T00:00:00.000Z',
        timeSlot: '09:00-11:00',
        supervisors: [{ id: 's-2', assistantId: 'u-ali', assistant: { id: 'u-ali', name: 'Ali Yılmaz' }, status: 'accepted' }],
        declined: [],
      }),
    ]
    const tasks: CalendarTask[] = [
      task({ id: 't-1', assistantId: 'u-ali', assistantName: 'Ali Yılmaz', date: '2026-12-08T00:00:00.000Z', description: 'Tutanak', status: 'assigned' }),
    ]
    const schedule: WeeklyScheduleEntry[] = [
      lesson({ id: 'l-1', assistantId: 'u-ali', dayOfWeek: 2, timeSlot: '11:00-12:00', description: 'Lab Dersi' }),
      lesson({ id: 'l-2', assistantId: 'u-ayse', dayOfWeek: 3, timeSlot: '10:00-12:00', description: 'Çarşamba Dersi' }),
    ]

    const board = buildCalendarBoard({
      range: { from: '2026-12-07', to: '2026-12-13' },
      selectedDay: '2026-12-08',
      today: '2026-12-08',
      people,
      exams,
      tasks,
      schedule,
    })

    const aliTue = board.rows[0].cellByDay['2026-12-08']
    expect(aliTue.isEmpty).toBe(false)
    // Chronological timed items first (09:00 exam, 11:00 lesson, 13:00 exam), then all-day task
    expect(aliTue.items.map((item) => ({ kind: item.kind, letter: item.letter, label: item.label, status: item.status, allDay: item.allDay }))).toEqual([
      { kind: 'exam', letter: 'S', label: 'MAT 103', status: 'accepted', allDay: false },
      { kind: 'lesson', letter: 'D', label: 'Lab Dersi', status: undefined, allDay: false },
      { kind: 'exam', letter: 'S', label: 'GMI 211', status: 'pending', allDay: false },
      { kind: 'task', letter: 'G', label: 'Tutanak', status: 'pending', allDay: true },
    ])
    expect(aliTue.visibleItems).toHaveLength(2)
    expect(aliTue.overflowCount).toBe(2)
    expect(aliTue.overflowLabel).toBe('+2')
    expect(aliTue.allDayItems.map((i) => i.recordId)).toEqual(['t-1'])
    expect(aliTue.timedItems.map((i) => i.recordId)).toEqual(['ex-2', 'l-1', 'ex-1'])

    // Ayşe declined GMI 211 on Tuesday and has no other Tuesday items → cell is empty!
    const ayseTue = board.rows[1].cellByDay['2026-12-08']
    expect(ayseTue.items).toEqual([])
    expect(ayseTue.isEmpty).toBe(true)
    expect(ayseTue.overflowLabel).toBeNull()

    // Ayşe's Wednesday lesson appears on Wednesday (2026-12-09)
    const ayseWed = board.rows[1].cellByDay['2026-12-09']
    expect(ayseWed.isEmpty).toBe(false)
    expect(ayseWed.items.map((i) => i.label)).toEqual(['Çarşamba Dersi'])
  })

  it('excludes exams and tasks outside the requested range and repeats weekly lessons across a 28-day range', () => {
    const exams: CalendarExam[] = [
      exam({
        id: 'ex-before',
        date: '2026-12-06T00:00:00.000Z',
        supervisors: [{ id: 's-b', assistantId: 'u-ali', assistant: { id: 'u-ali', name: 'Ali Yılmaz' }, status: 'accepted' }],
      }),
      exam({
        id: 'ex-in',
        date: '2026-12-07T00:00:00.000Z',
        supervisors: [{ id: 's-i', assistantId: 'u-ali', assistant: { id: 'u-ali', name: 'Ali Yılmaz' }, status: 'accepted' }],
      }),
      exam({
        id: 'ex-after',
        date: '2026-12-14T00:00:00.000Z',
        supervisors: [{ id: 's-a', assistantId: 'u-ali', assistant: { id: 'u-ali', name: 'Ali Yılmaz' }, status: 'accepted' }],
      }),
    ]
    const tasks: CalendarTask[] = [
      task({ id: 't-before', assistantId: 'u-ali', date: '2026-12-06T00:00:00.000Z' }),
      task({ id: 't-after', assistantId: 'u-ali', date: '2026-12-14T00:00:00.000Z' }),
    ]
    const schedule: WeeklyScheduleEntry[] = [
      lesson({ id: 'l-mon', assistantId: 'u-ali', dayOfWeek: 1, timeSlot: '09:00-11:00', description: 'Pzt Dersi' }),
    ]

    const weekBoard = buildCalendarBoard({
      range: { from: '2026-12-07', to: '2026-12-13' },
      selectedDay: '2026-12-07',
      today: '2026-12-07',
      people,
      exams,
      tasks,
      schedule,
    })

    const allAliIds = weekBoard.rows[0].cells.flatMap((cell) => cell.items.map((item) => item.recordId))
    expect(allAliIds).toEqual(['l-mon', 'ex-in'])

    // In 28-day month range, Monday lesson repeats 4 times
    const monthRange = calendarBoardRange('2026-12-07', 'month')
    const monthBoard = buildCalendarBoard({
      range: monthRange,
      selectedDay: '2026-12-07',
      today: '2026-12-07',
      people,
      exams: [],
      tasks: [],
      schedule,
    })
    const monLessonDays = monthBoard.rows[0].cells.filter((cell) => cell.items.length > 0).map((cell) => cell.day)
    expect(monLessonDays).toEqual(['2026-12-07', '2026-12-14', '2026-12-21', '2026-12-28'])
  })
})

describe('buildCalendarBoard — day summary and selected day detail', () => {
  const people: PointPerson[] = [
    person({ id: 'u-ali', name: 'Ali Yılmaz', rank: 1, totalPoints: 8 }),
    person({ id: 'u-ayse', name: 'Ayşe Kaya', rank: 2, totalPoints: 10 }),
    person({ id: 'u-cem', name: 'Cem Demir', rank: 3, totalPoints: 12 }),
    person({ id: 'u-elif', name: 'Elif Şahin', rank: 4, totalPoints: 15 }),
  ]

  it('computes day summary counts (distinct lesson people, omitting zeroes) and full exam/task/person detail', () => {
    // 2026-12-08 is Tuesday (weekday 2)
    const exams: CalendarExam[] = [
      exam({
        id: 'ex-1',
        courseCode: 'GMI 211',
        courseName: 'Termodinamik I',
        date: '2026-12-08T00:00:00.000Z',
        timeSlot: '13:00-15:00',
        requiredSupervisors: 3,
        supervisors: [
          { id: 's-1', assistantId: 'u-ali', assistant: { id: 'u-ali', name: 'Ali Yılmaz' }, status: 'accepted' },
          { id: 's-2', assistantId: 'u-ayse', assistant: { id: 'u-ayse', name: 'Ayşe Kaya' }, status: 'pending' },
        ],
        declined: [{ id: 'u-cem', name: 'Cem Demir' }],
      }),
      exam({
        id: 'ex-2',
        courseCode: 'MAT 103',
        courseName: 'Matematik I',
        date: '2026-12-08T00:00:00.000Z',
        timeSlot: '09:00-11:00',
        requiredSupervisors: 1,
        supervisors: [
          { id: 's-3', assistantId: 'u-ali', assistant: { id: 'u-ali', name: 'Ali Yılmaz' }, status: 'accepted' },
          { id: 's-4', assistantId: 'u-ayse', assistant: { id: 'u-ayse', name: 'Ayşe Kaya' }, status: 'accepted' },
        ],
        declined: [],
      }),
    ]
    const tasks: CalendarTask[] = [
      task({ id: 't-1', assistantId: 'u-cem', assistantName: 'Cem Demir', date: '2026-12-08T00:00:00.000Z', description: 'Tutanak yazımı', status: 'approved' }),
    ]
    // Ali has TWO lessons on Tuesday → counts as 1 person with lessons!
    const schedule: WeeklyScheduleEntry[] = [
      lesson({ id: 'l-1', assistantId: 'u-ali', dayOfWeek: 2, timeSlot: '10:00-11:00', description: 'Ders 1' }),
      lesson({ id: 'l-2', assistantId: 'u-ali', dayOfWeek: 2, timeSlot: '16:00-17:00', description: 'Ders 2' }),
    ]

    const board = buildCalendarBoard({
      range: { from: '2026-12-07', to: '2026-12-13' },
      selectedDay: '2026-12-08',
      today: '2026-12-08',
      people,
      exams,
      tasks,
      schedule,
    })

    // Tuesday summary: 2 exams, 1 task, 1 lesson person (Ali), 1 free person (Elif)
    const tueCol = board.days.find((col) => col.day === '2026-12-08')!
    expect(tueCol.summary).toEqual({
      examCount: 2,
      taskCount: 1,
      lessonPersonCount: 1,
      freePersonCount: 1,
      label: '2 sınav, 1 görev, 1 ders; 1 kişi boş',
    })
    expect(board.selectedDay.summary).toEqual(tueCol.summary)

    // Wednesday (empty day): omits zero work counts
    const wedCol = board.days.find((col) => col.day === '2026-12-09')!
    expect(wedCol.summary).toEqual({
      examCount: 0,
      taskCount: 0,
      lessonPersonCount: 0,
      freePersonCount: 4,
      label: '4 kişi boş',
    })

    // Selected day items: chronological exams (09:00 MAT 103, 13:00 GMI 211), then all-day task
    expect(board.selectedDay.items).toHaveLength(3)
    const [mat, gmi, tutanak] = board.selectedDay.items
    expect(mat.kind).toBe('exam')
    if (mat.kind === 'exam') {
      expect(mat.timeSlot).toBe('09:00\u201311:00')
      expect(mat.assignedCount).toBe(2)
      expect(mat.requiredCount).toBe(1)
      expect(mat.missingCount).toBe(0)
      expect(mat.countLabel).toBe('2 atandı · 1 gerekli')
      expect(mat.missingLabel).toBeNull()
    }
    expect(gmi.kind).toBe('exam')
    if (gmi.kind === 'exam') {
      expect(gmi.timeSlot).toBe('13:00\u201315:00')
      expect(gmi.assignedCount).toBe(2)
      expect(gmi.requiredCount).toBe(3)
      expect(gmi.missingCount).toBe(1)
      expect(gmi.countLabel).toBe('2 atandı · 3 gerekli')
      expect(gmi.missingLabel).toBe('1 eksik')
      // Declined supervisor appears under exam in day panel with status 'rejected'
      expect(gmi.supervisors).toEqual([
        { id: 'u-ali', name: 'Ali Yılmaz', status: 'accepted' },
        { id: 'u-ayse', name: 'Ayşe Kaya', status: 'pending' },
        { id: 'u-cem', name: 'Cem Demir', status: 'rejected' },
      ])
    }
    expect(tutanak.kind).toBe('task')
    if (tutanak.kind === 'task') {
      expect(tutanak.allDay).toBe(true)
      expect(tutanak.allDayLabel).toBe('Tüm gün')
      expect(tutanak.assistantName).toBe('Cem Demir')
      expect(tutanak.status).toBe('accepted')
    }

    // Selected day people status in rank order
    expect(board.selectedDay.people.map((entry) => ({
      id: entry.person.id,
      isFree: entry.isFree,
      statusText: entry.statusText,
    }))).toEqual([
      { id: 'u-ali', isFree: false, statusText: '09:00\u201311:00 MAT 103, 10:00\u201311:00 Ders 1, 13:00\u201315:00 GMI 211, 16:00\u201317:00 Ders 2' },
      { id: 'u-ayse', isFree: false, statusText: '09:00\u201311:00 MAT 103, 13:00\u201315:00 GMI 211' },
      { id: 'u-cem', isFree: false, statusText: 'Tüm gün Tutanak yazımı' },
      { id: 'u-elif', isFree: true, statusText: 'Boş' },
    ])
  })

  it('omits free count in summary when nobody is free and provides empty day label when no work exists', () => {
    const onePerson = [person({ id: 'u-ali', name: 'Ali Yılmaz', rank: 1, totalPoints: 8 })]
    const busyBoard = buildCalendarBoard({
      range: { from: '2026-12-08', to: '2026-12-08' },
      selectedDay: '2026-12-08',
      today: '2026-12-08',
      people: onePerson,
      exams: [exam({
        id: 'ex-1',
        date: '2026-12-08T00:00:00.000Z',
        supervisors: [{ id: 's-1', assistantId: 'u-ali', assistant: { id: 'u-ali', name: 'Ali Yılmaz' }, status: 'accepted' }],
      })],
      tasks: [],
      schedule: [],
    })
    expect(busyBoard.selectedDay.summary.label).toBe('1 sınav')

    const emptyBoard = buildCalendarBoard({
      range: { from: '2026-12-09', to: '2026-12-09' },
      selectedDay: '2026-12-09',
      today: '2026-12-08',
      people: onePerson,
      exams: [],
      tasks: [],
      schedule: [],
    })
    expect(emptyBoard.selectedDay.items).toEqual([])
    expect(emptyBoard.selectedDay.emptyLabel).toBe('Bu gün iş yok')
    expect(emptyBoard.selectedDay.summary.label).toBe('1 kişi boş')
  })
})

describe('slotAvailability — time-slot conflicts and non-blocking tasks', () => {
  const people: PointPerson[] = [
    person({ id: 'u-ali', name: 'Ali Yılmaz', rank: 1, totalPoints: 8 }),
    person({ id: 'u-ayse', name: 'Ayşe Kaya', rank: 2, totalPoints: 10 }),
    person({ id: 'u-cem', name: 'Cem Demir', rank: 3, totalPoints: 12 }),
  ]

  // 2026-12-08 is Tuesday (weekday 2)
  const board = buildCalendarBoard({
    range: { from: '2026-12-07', to: '2026-12-13' },
    selectedDay: '2026-12-08',
    today: '2026-12-08',
    people,
    exams: [
      exam({
        id: 'ex-1',
        date: '2026-12-08T00:00:00.000Z',
        timeSlot: '13:00-15:00',
        supervisors: [{ id: 's-1', assistantId: 'u-ali', assistant: { id: 'u-ali', name: 'Ali Yılmaz' }, status: 'accepted' }],
        declined: [{ id: 'u-cem', name: 'Cem Demir' }],
      }),
    ],
    tasks: [
      task({ id: 't-1', assistantId: 'u-cem', date: '2026-12-08T00:00:00.000Z', description: 'Görev 1' }),
      task({ id: 't-2', assistantId: 'u-cem', date: '2026-12-08T00:00:00.000Z', description: 'Görev 2' }),
      task({ id: 't-3', assistantId: 'u-cem', date: '2026-12-08T00:00:00.000Z', description: 'Görev 3' }),
    ],
    schedule: [
      lesson({ id: 'l-1', assistantId: 'u-ayse', dayOfWeek: 2, timeSlot: '10:00-12:00', description: 'Matematik' }),
    ],
  })

  it('detects exam-exam overlap and allows non-overlapping hours on the same day', () => {
    expect(slotAvailability(board, 'u-ali', '2026-12-08', '14:00-16:00')).toEqual({
      available: false,
      overlappingExam: true,
      lesson: false,
      sameDayExam: true,
    })
    // Adjacent or earlier hour does not overlap
    expect(slotAvailability(board, 'u-ali', '2026-12-08', '09:00-11:00')).toEqual({
      available: true,
      overlappingExam: false,
      lesson: false,
      sameDayExam: true,
    })
    // Excluding the exam itself clears the conflict
    expect(slotAvailability(board, 'u-ali', '2026-12-08', '13:00-15:00', 'ex-1')).toEqual({
      available: true,
      overlappingExam: false,
      lesson: false,
      sameDayExam: false,
    })
  })

  it('blocks only the lesson hour, not the rest of the day', () => {
    expect(slotAvailability(board, 'u-ayse', '2026-12-08', '11:00-13:00')).toEqual({
      available: false,
      overlappingExam: false,
      lesson: true,
      sameDayExam: false,
    })
    expect(slotAvailability(board, 'u-ayse', '2026-12-08', '13:00-15:00')).toEqual({
      available: true,
      overlappingExam: false,
      lesson: false,
      sameDayExam: false,
    })
  })

  it('never closes a day because of all-day tasks or declined supervisions', () => {
    // Cem has 3 tasks on Tuesday and declined ex-1 at 13:00-15:00 → still fully available!
    expect(slotAvailability(board, 'u-cem', '2026-12-08', '13:00-15:00')).toEqual({
      available: true,
      overlappingExam: false,
      lesson: false,
      sameDayExam: false,
    })
  })
})

describe('buildBoardDayHours (E5-09)', () => {
  const people: PointPerson[] = [
    person({ id: 'u-ali', name: 'Ali Yılmaz', rank: 1, totalPoints: 8 }),
    person({ id: 'u-ayse', name: 'Ayşe Kaya', rank: 2, totalPoints: 10 }),
    person({ id: 'u-cem', name: 'Cem Demir', rank: 3, totalPoints: 14 }),
  ]

  it('produces 12 hourly columns from 08:00 to 19:00 (08–20 range) and separates all-day tasks from timed slots', () => {
    const board = buildCalendarBoard({
      range: { from: '2026-12-08', to: '2026-12-08' },
      selectedDay: '2026-12-08',
      today: '2026-12-08',
      people,
      exams: [
        exam({
          id: 'ex-1',
          courseCode: 'GMI 211',
          courseName: 'Termodinamik I',
          date: '2026-12-08T00:00:00.000Z',
          timeSlot: '09:30-11:30',
          supervisors: [{ id: 's-1', assistantId: 'u-ali', assistant: { id: 'u-ali', name: 'Ali Yılmaz' }, status: 'accepted' }],
          declined: [{ id: 'u-cem', name: 'Cem Demir' }],
        }),
      ],
      tasks: [
        task({ id: 't-1', assistantId: 'u-ali', assistantName: 'Ali Yılmaz', description: 'MÜDEK raporu' }),
        task({ id: 't-2', assistantId: 'u-cem', assistantName: 'Cem Demir', description: 'Tutanak', status: 'pending' }),
      ],
      schedule: [
        lesson({ id: 'w-1', assistantId: 'u-ayse', dayOfWeek: 2, timeSlot: '13:00-15:00', description: 'GMI 105 lab' }),
      ],
    })

    const schedule = buildBoardDayHours(board)

    expect(BOARD_DAY_HOURS).toEqual([8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19])
    expect(schedule.day).toBe('2026-12-08')
    expect(schedule.hours).toHaveLength(12)
    expect(schedule.hours[0]).toEqual({ hour: 8, startTime: '08:00', endTime: '09:00', label: '08:00' })
    expect(schedule.hours[11]).toEqual({ hour: 19, startTime: '19:00', endTime: '20:00', label: '19:00' })

    // Ranked person order preserved
    expect(schedule.rows.map((row) => row.person.id)).toEqual(['u-ali', 'u-ayse', 'u-cem'])

    // Ali: task in allDayItems only; exam 09:30-11:30 spans 09:00, 10:00, 11:00 and NOT 08:00 or 12:00
    const ali = schedule.rows[0]
    expect(ali.allDayItems.map((item) => item.label)).toEqual(['MÜDEK raporu'])
    expect(ali.slots.filter((slot) => !slot.isEmpty).map((slot) => slot.startTime)).toEqual(['09:00', '10:00', '11:00'])
    expect(ali.slots.find((slot) => slot.hour === 10)?.items.map((item) => item.label)).toEqual(['GMI 211'])
    expect(ali.slots.find((slot) => slot.hour === 12)?.isEmpty).toBe(true)

    // Ayşe: lesson 13:00-15:00 spans 13:00 and 14:00, NOT 15:00
    const ayse = schedule.rows[1]
    expect(ayse.allDayItems).toEqual([])
    expect(ayse.slots.filter((slot) => !slot.isEmpty).map((slot) => slot.startTime)).toEqual(['13:00', '14:00'])

    // Cem: declined exam is excluded; only all-day task appears, all hour slots stay empty
    const cem = schedule.rows[2]
    expect(cem.allDayItems.map((item) => ({ label: item.label, status: item.status }))).toEqual([
      { label: 'Tutanak', status: 'awaiting-approval' },
    ])
    expect(cem.slots.every((slot) => slot.isEmpty)).toBe(true)
  })

  it('flags overlapping exam/lesson or exam/exam slots as conflicts without false positives on adjacent times', () => {
    const board = buildCalendarBoard({
      range: { from: '2026-12-08', to: '2026-12-08' },
      selectedDay: '2026-12-08',
      today: '2026-12-08',
      people,
      exams: [
        exam({
          id: 'ex-1',
          courseCode: 'GMI 211',
          courseName: 'Termodinamik I',
          date: '2026-12-08T00:00:00.000Z',
          timeSlot: '09:30-11:30',
          supervisors: [{ id: 's-1', assistantId: 'u-ali', assistant: { id: 'u-ali', name: 'Ali Yılmaz' }, status: 'accepted' }],
        }),
        exam({
          id: 'ex-2',
          courseCode: 'MAT 103',
          courseName: 'Matematik I',
          date: '2026-12-08T00:00:00.000Z',
          timeSlot: '10:00-10:30',
          supervisors: [{ id: 's-2', assistantId: 'u-ayse', assistant: { id: 'u-ayse', name: 'Ayşe Kaya' }, status: 'pending' }],
        }),
        exam({
          id: 'ex-3',
          courseCode: 'FIZ 101',
          courseName: 'Fizik I',
          date: '2026-12-08T00:00:00.000Z',
          timeSlot: '10:30-11:00',
          supervisors: [{ id: 's-3', assistantId: 'u-ayse', assistant: { id: 'u-ayse', name: 'Ayşe Kaya' }, status: 'accepted' }],
        }),
      ],
      tasks: [],
      schedule: [
        lesson({ id: 'w-1', assistantId: 'u-ali', dayOfWeek: 2, timeSlot: '10:00-12:00', description: 'GMI 105 lab' }),
      ],
    })

    const schedule = buildBoardDayHours(board)

    // Ali: exam 09:30-11:30 overlaps lesson 10:00-12:00 at 10:00 and 11:00, not 09:00
    const ali = schedule.rows[0]
    expect(ali.slots.find((slot) => slot.hour === 9)?.hasConflict).toBe(false)
    expect(ali.slots.find((slot) => slot.hour === 10)?.hasConflict).toBe(true)
    expect(ali.slots.find((slot) => slot.hour === 10)?.items.map((item) => item.label)).toEqual(['GMI 211', 'GMI 105 lab'])
    expect(ali.slots.find((slot) => slot.hour === 11)?.hasConflict).toBe(true)

    // Ayşe: 10:00-10:30 and 10:30-11:00 share hour 10 bucket but do not overlap in minutes
    const ayse = schedule.rows[1]
    const ayse10 = ayse.slots.find((slot) => slot.hour === 10)!
    expect(ayse10.items.map((item) => item.label)).toEqual(['MAT 103', 'FIZ 101'])
    expect(ayse10.hasConflict).toBe(false)
  })

  it('assigns span positions (single, start, middle, end) for multi-hour items, preserves concurrent items, clips overflow, and marks half-hour starts', () => {
    const board = buildCalendarBoard({
      range: { from: '2026-12-08', to: '2026-12-08' },
      selectedDay: '2026-12-08',
      today: '2026-12-08',
      people,
      exams: [
        // 2-hour exam (10:00-12:00) -> 10:00 start, 11:00 end
        exam({
          id: 'ex-2h',
          courseCode: 'GMI 211',
          courseName: 'Termodinamik I',
          date: '2026-12-08T00:00:00.000Z',
          timeSlot: '10:00-12:00',
          supervisors: [{ id: 's-1', assistantId: 'u-ali', assistant: { id: 'u-ali', name: 'Ali Yılmaz' }, status: 'accepted' }],
        }),
        // 1-hour exam starting at the same hour (10:00-11:00) -> preserved alongside GMI 211 as single
        exam({
          id: 'ex-1h-same',
          courseCode: 'MAT 103',
          courseName: 'Matematik I',
          date: '2026-12-08T00:00:00.000Z',
          timeSlot: '10:00-11:00',
          supervisors: [{ id: 's-2', assistantId: 'u-ali', assistant: { id: 'u-ali', name: 'Ali Yılmaz' }, status: 'pending' }],
        }),
        // 3-hour exam (09:00-12:00) -> 09:00 start, 10:00 middle, 11:00 end
        exam({
          id: 'ex-3h',
          courseCode: 'GMI 301',
          courseName: 'Isı Transferi',
          date: '2026-12-08T00:00:00.000Z',
          timeSlot: '09:00-12:00',
          supervisors: [{ id: 's-3', assistantId: 'u-ayse', assistant: { id: 'u-ayse', name: 'Ayşe Kaya' }, status: 'accepted' }],
        }),
        // Half-hour start (13:30-15:30) -> 13:00 start, 14:00 middle, 15:00 end
        exam({
          id: 'ex-half',
          courseCode: 'FIZ 101',
          courseName: 'Fizik I',
          date: '2026-12-08T00:00:00.000Z',
          timeSlot: '13:30-15:30',
          supervisors: [{ id: 's-4', assistantId: 'u-ayse', assistant: { id: 'u-ayse', name: 'Ayşe Kaya' }, status: 'accepted' }],
        }),
        // Overflow before grid (07:00-10:00) -> clipped to 08:00 start, 09:00 end
        exam({
          id: 'ex-early',
          courseCode: 'GMI 101',
          courseName: 'Gemi Makineleri',
          date: '2026-12-08T00:00:00.000Z',
          timeSlot: '07:00-10:00',
          supervisors: [{ id: 's-5', assistantId: 'u-cem', assistant: { id: 'u-cem', name: 'Cem Demir' }, status: 'accepted' }],
        }),
        // Overflow after grid (18:00-22:00) -> clipped to 18:00 start, 19:00 end
        exam({
          id: 'ex-late',
          courseCode: 'GMI 401',
          courseName: 'Gemi Yardımcı Makineleri',
          date: '2026-12-08T00:00:00.000Z',
          timeSlot: '18:00-22:00',
          supervisors: [{ id: 's-6', assistantId: 'u-cem', assistant: { id: 'u-cem', name: 'Cem Demir' }, status: 'pending' }],
        }),
        // Fully outside grid (06:00-08:00) -> omitted from 08:00-19:00 slots
        exam({
          id: 'ex-outside',
          courseCode: 'GMI 000',
          courseName: 'Erken Sınav',
          date: '2026-12-08T00:00:00.000Z',
          timeSlot: '06:00-08:00',
          supervisors: [{ id: 's-7', assistantId: 'u-cem', assistant: { id: 'u-cem', name: 'Cem Demir' }, status: 'accepted' }],
        }),
      ],
      tasks: [],
      schedule: [
        // 1-hour standalone lesson (14:00-15:00) -> single
        lesson({ id: 'w-1h', assistantId: 'u-ali', dayOfWeek: 2, timeSlot: '14:00-15:00', description: 'GMI 105 lab' }),
      ],
    })

    const schedule = buildBoardDayHours(board)

    const spansAt = (personIndex: number, hour: number) =>
      schedule.rows[personIndex].slots
        .find((slot) => slot.hour === hour)!
        .items.map((item) => ({ label: item.label, span: item.span }))

    // Ali: 2-hour GMI 211 (start at 10:00, end at 11:00) + concurrent 1-hour MAT 103 at 10:00 (single) + standalone 1-hour lesson at 14:00 (single)
    expect(spansAt(0, 10)).toEqual([
      { label: 'GMI 211', span: 'start' },
      { label: 'MAT 103', span: 'single' },
    ])
    expect(spansAt(0, 11)).toEqual([{ label: 'GMI 211', span: 'end' }])
    expect(spansAt(0, 14)).toEqual([{ label: 'GMI 105 lab', span: 'single' }])

    // Ayşe: 3-hour GMI 301 (start/middle/end) and half-hour FIZ 101 (13:30-15:30 -> start at 13:00, middle at 14:00, end at 15:00)
    expect(spansAt(1, 9)).toEqual([{ label: 'GMI 301', span: 'start' }])
    expect(spansAt(1, 10)).toEqual([{ label: 'GMI 301', span: 'middle' }])
    expect(spansAt(1, 11)).toEqual([{ label: 'GMI 301', span: 'end' }])
    expect(spansAt(1, 13)).toEqual([{ label: 'FIZ 101', span: 'start' }])
    expect(spansAt(1, 14)).toEqual([{ label: 'FIZ 101', span: 'middle' }])
    expect(spansAt(1, 15)).toEqual([{ label: 'FIZ 101', span: 'end' }])

    // Cem: clipped overflow at start and end of grid; fully outside exam excluded
    expect(spansAt(2, 8)).toEqual([{ label: 'GMI 101', span: 'start' }])
    expect(spansAt(2, 9)).toEqual([{ label: 'GMI 101', span: 'end' }])
    expect(spansAt(2, 18)).toEqual([{ label: 'GMI 401', span: 'start' }])
    expect(spansAt(2, 19)).toEqual([{ label: 'GMI 401', span: 'end' }])
    expect(schedule.rows[2].slots.flatMap((slot) => slot.items).some((item) => item.label === 'GMI 000')).toBe(false)
  })
})



