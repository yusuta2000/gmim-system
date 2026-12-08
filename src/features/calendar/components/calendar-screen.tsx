'use client'

import { useCallback, useEffect, useId, useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { MoreHorizontal } from 'lucide-react'
import { fieldControl, Menu, PageHeader, recordHeadButton, SegmentedSwitch, useDesktopPointer } from '@/components/design-system'
import { usePortalContext } from '@/components/app-shell/portal-context'
import { ScreenReturn } from '@/components/entity/record-navigation'
import { useRecordNavigationSession } from '@/components/entity/record-navigation-context'
import { Button } from '@/components/ui/button'
import { buildCalendarAddress, parseCalendarAddress } from '@/features/calendar/calendar-address'
import { DepartmentCalendarFace } from '@/features/calendar/components/department-calendar-face'
import { ExamForm } from '@/features/calendar/components/exam-form'
import { PersonCalendarFace } from '@/features/calendar/components/person-calendar-face'
import { PersonalCalendarFace } from '@/features/calendar/components/personal-calendar-face'
import { ScheduleForm, WeeklySchedule } from '@/features/calendar/components/weekly-schedule'
import { usePersonOptions } from '@/features/calendar/components/supervisor-actions'
import { useCalendarExams, useWeeklySchedule } from '@/features/calendar/queries/use-calendar'
import { TaskCompose, type TaskComposeInitial } from '@/features/tasks/components/task-compose'
import { istanbulDay } from '@/lib/format'
import { cn } from '@/lib/utils'

const DOMAINS = [{ key: 'exams', label: 'Sınavlar' }, { key: 'schedule', label: 'Haftalık program' }] as const
const FACES = [{ key: 'bolum', label: 'Bölüm' }, { key: 'benim', label: 'Benim' }] as const

// Takvim kabuğu (E5-04): adresi (`date`, `view`, `person`, `domain`, `yuz`) çözer ve üç yüzü
// (Bölüm, Benim, Kişi) ya da Haftalık programı çizer. Yönetici varsayılan Bölüm · Hafta ile açılır.
export function CalendarScreen() {
  const { department, user } = usePortalContext()
  const router = useRouter()
  const pathname = usePathname()
  const navigation = useRecordNavigationSession()
  const searchParams = useSearchParams()
  const search = searchParams.toString()
  const canManage = user.role !== 'user'
  const address = parseCalendarAddress(searchParams, canManage)
  const { domain, face, yuz, person, date, view, needsListRedirect } = address
  const people = usePersonOptions(department, canManage)
  const personField = useId()
  const exams = useCalendarExams(department)
  const schedule = useWeeklySchedule(department)
  const [examDialog, setExamDialog] = useState(false)
  const [scheduleDialog, setScheduleDialog] = useState(false)
  const [taskDialog, setTaskDialog] = useState(false)
  const [taskDialogOpened, setTaskDialogOpened] = useState(false)
  const [taskInitial, setTaskInitial] = useState<TaskComposeInitial | undefined>(undefined)
  const [viewSlot, setViewSlot] = useState<HTMLElement | null>(null)
  const desktop = useDesktopPointer() === true

  const openTaskCompose = useCallback((initial?: TaskComposeInitial) => {
    setTaskInitial(initial)
    setTaskDialogOpened(true)
    setTaskDialog(true)
  }, [])

  const replaceParams = useCallback((changes: Record<string, string | null>) => {
    const to = buildCalendarAddress(new URLSearchParams(search), changes)
    // Reached by a command ("Takvimini gör"), the view changes in place and keeps its way back.
    if (!navigation?.replaceAddress(to)) router.replace(to)
  }, [navigation, router, search])

  // Legacy `view=list` addresses redirect to `view=day` without adding a history entry.
  useEffect(() => {
    if (needsListRedirect) replaceParams({ view: 'day' })
  }, [needsListRedirect, replaceParams])

  const actions = canManage ? (
    <>
      {/* One main action in the page head; secondary actions sit in its "⋯" menu (ADR-0031 madde 4). The main action is
          read first (Fatih, 2026-12-07); the "⋯" keeps its place left of it on the screen by flex order. */}
      <Button type="button" onClick={() => setExamDialog(true)}>Sınav ekle</Button>
      <Menu
        trigger={(
          <button type="button" aria-label="Takvim işlemleri" className={`${recordHeadButton} order-first`}>
            <MoreHorizontal aria-hidden="true" className="size-4" />
          </button>
        )}
        items={[
          { label: 'Görev oluştur', onSelect: () => openTaskCompose() },
          { label: 'Program ekle', onSelect: () => setScheduleDialog(true) },
          { label: 'Haftalık program', onSelect: () => replaceParams({ domain: 'schedule' }) },
        ]}
      />
      <ExamForm department={department} open={examDialog} onOpenChange={setExamDialog} />
      <ScheduleForm department={department} open={scheduleDialog} onOpenChange={setScheduleDialog} />
      {taskDialogOpened && <TaskCompose open={taskDialog} onOpenChange={setTaskDialog} initial={taskInitial} />}
    </>
  ) : (
    <>
      <Button type="button" onClick={() => openTaskCompose()}>Görev bildir</Button>
      {taskDialogOpened && <TaskCompose open={taskDialog} onOpenChange={setTaskDialog} initial={taskInitial} />}
    </>
  )

  // A desktop mouse (as on Görevler): the face/domain switch, person picker (outside Bölüm) and view switch share the
  // header's view row, so the Peek opens under them; elsewhere they stay at the top of the page.
  const toolbar = (
    <div data-part="calendar-toolbar" className={desktop ? 'flex min-w-0 flex-1 items-center gap-4' : 'mb-6 flex flex-col items-start gap-6 lg:flex-row lg:items-center lg:gap-4'}>
      {canManage ? (
        <SegmentedSwitch
          label="Takvim yüzü"
          options={FACES}
          value={yuz}
          onChange={(key) => replaceParams({ domain: null, person: null, yuz: key === 'bolum' ? null : 'benim' })}
          className="inline-flex"
        />
      ) : (
        <SegmentedSwitch
          label="Takvim veri alanı"
          options={DOMAINS}
          value={domain}
          onChange={(key) => replaceParams({ domain: key === 'exams' ? null : 'schedule' })}
          className="inline-flex"
        />
      )}
      {domain === 'exams' && canManage && face === 'kisi' && (
        <div className="flex max-w-90 flex-col gap-1.5 lg:flex-row lg:items-center lg:gap-2">
          <label htmlFor={personField} className="text-label whitespace-nowrap">Kimin takvimi</label>
          <select
            id={personField}
            value={person ?? ''}
            onChange={(event) => replaceParams({ person: event.target.value || null, date: date ?? istanbulDay() })}
            className={cn(fieldControl, 'w-auto')}
          >
            <option value="">Herkes</option>
            {(people.data ?? []).filter((option) => option.isActive && ['user', 'admin'].includes(option.role)).map((option) => (
              <option key={option.id} value={option.id}>{option.name}</option>
            ))}
          </select>
        </div>
      )}
      {/* The active face draws its view switch here on a desktop, so the switches share one row. */}
      {domain === 'exams' && <div ref={setViewSlot} className="hidden lg:ml-auto lg:block" />}
    </div>
  )

  const faceProps = {
    department,
    askedDay: date,
    view,
    viewerId: user.id,
    canManage,
    exams,
    schedule,
    viewSlot,
    onReplace: replaceParams,
    onEmptySlotClick: !canManage ? (day: string) => openTaskCompose({ date: day }) : undefined,
  }

  return (
    <div>
      {/* Under an exam's own page (/calendar/exams/<id>) the record names the way back, not the calendar. */}
      <PageHeader title="Takvim" back={pathname === '/calendar' && <ScreenReturn />} actions={actions} view={desktop ? toolbar : undefined} />

      {!desktop && toolbar}

      {domain === 'schedule' ? (
        <WeeklySchedule department={department} manager={canManage} />
      ) : face === 'bolum' ? (
        <DepartmentCalendarFace
          department={department}
          askedDay={date}
          view={view}
          canManage={canManage}
          viewSlot={viewSlot}
          onReplace={replaceParams}
        />
      ) : face === 'kisi' && person ? (
        <PersonCalendarFace {...faceProps} person={person} desktop={desktop} />
      ) : (
        <PersonalCalendarFace {...faceProps} />
      )}
    </div>
  )
}
