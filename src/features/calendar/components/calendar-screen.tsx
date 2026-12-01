'use client'

import { useRef, useState, type FormEvent } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { LoaderCircle, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { EmptyLine, ErrorBlock, ListSkeleton, PageHeader, SectionLabel } from '@/components/design-system'
import { usePortalContext } from '@/components/app-shell/portal-context'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { peopleKeys } from '@/features/people/queries/people-keys'
import { CalendarMonth } from '@/features/calendar/components/calendar-month'
import { useCalendarExams, useWeeklySchedule } from '@/features/calendar/queries/use-calendar'
import { invalidateFor } from '@/lib/query-invalidation'
import { apiFetch } from '@/lib/api-client'
import { FRESH } from '@/lib/query-freshness'

const DAY_NAMES: Record<number, string> = { 1: 'Pazartesi', 2: 'Salı', 3: 'Çarşamba', 4: 'Perşembe', 5: 'Cuma', 6: 'Cumartesi', 7: 'Pazar' }

type PersonOption = { id: string; name: string; role: string; isActive: boolean }

const post = (url: string, body: unknown) => apiFetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })

// Takvim: the exams (a month, a week or a list, MonthGrid) and the weekly programme. Opening an exam goes to its record
// (`/calendar/exams/<id>`, or the Peek on a desktop mouse), where a manager assigns supervisors.
export function CalendarScreen() {
  const { department, user } = usePortalContext()
  const router = useRouter()
  const searchParams = useSearchParams()
  const queryClient = useQueryClient()
  const canManage = user.role !== 'user'
  const domain = searchParams.get('domain') === 'schedule' ? 'schedule' : 'exams'
  const exams = useCalendarExams(department)
  const schedule = useWeeklySchedule(department)
  const [examDialog, setExamDialog] = useState(false)
  const [scheduleDialog, setScheduleDialog] = useState(false)
  const firstExamInput = useRef<HTMLInputElement>(null)

  const people = useQuery({
    queryKey: peopleKeys.options(department),
    queryFn: () => apiFetch<PersonOption[]>(`/api/people?department=${department}&mode=options`),
    enabled: canManage,
    staleTime: FRESH.long,
  })

  function replaceParams(changes: Record<string, string | null>) {
    const next = new URLSearchParams(searchParams.toString())
    Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)))
    router.replace(`/calendar?${next.toString()}`)
  }

  const createExam = useMutation({
    mutationFn: (payload: Record<string, unknown>) => post('/api/exams', { ...payload, department }),
    onSuccess: async () => { await invalidateFor(queryClient, 'examChanged', department); setExamDialog(false); toast.success('Sınav eklendi') },
    onError: (error) => { toast.error(error.message); requestAnimationFrame(() => firstExamInput.current?.focus()) },
  })
  const createSchedule = useMutation({
    mutationFn: (payload: Record<string, unknown>) => post('/api/weekly-schedule', payload),
    onSuccess: async () => { await invalidateFor(queryClient, 'scheduleChanged', department); setScheduleDialog(false); toast.success('Program kaydı eklendi') },
    onError: (error) => toast.error(error.message),
  })
  const deleteSchedule = useMutation({
    mutationFn: (id: string) => apiFetch(`/api/weekly-schedule?id=${id}`, { method: 'DELETE' }),
    onSuccess: async () => { await invalidateFor(queryClient, 'scheduleChanged', department); toast.success('Program kaydı silindi') },
    onError: (error) => toast.error(error.message),
  })

  function submitExam(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    createExam.mutate({
      courseCode: data.get('courseCode'), courseName: data.get('courseName'), instructor: data.get('instructor'),
      date: data.get('date'), day: data.get('day'), timeSlot: data.get('timeSlot'), classroom: data.get('classroom'),
      requiredSupervisors: Number(data.get('requiredSupervisors')), notes: data.get('notes'),
    })
  }

  function submitSchedule(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    createSchedule.mutate({ assistantId: data.get('assistantId'), dayOfWeek: Number(data.get('dayOfWeek')), timeSlot: data.get('timeSlot'), description: data.get('description') })
  }

  const actions = canManage && (
    <>
      <Dialog open={examDialog} onOpenChange={setExamDialog}>
        <DialogTrigger asChild><Button>Sınav ekle</Button></DialogTrigger>
        <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader><DialogTitle>Yeni sınav</DialogTitle><DialogDescription>{department} bölümüne sınav ekleyin. Zorunlu alanlar yıldızla işaretlidir.</DialogDescription></DialogHeader>
          <form className="grid gap-4 sm:grid-cols-2" onSubmit={submitExam} noValidate>
            <div className="space-y-2"><Label htmlFor="exam-code">Ders kodu *</Label><Input ref={firstExamInput} id="exam-code" name="courseCode" required /></div>
            <div className="space-y-2"><Label htmlFor="exam-name">Ders adı *</Label><Input id="exam-name" name="courseName" required /></div>
            <div className="space-y-2"><Label htmlFor="exam-instructor">Öğretim üyesi</Label><Input id="exam-instructor" name="instructor" /></div>
            <div className="space-y-2"><Label htmlFor="exam-room">Sınıf</Label><Input id="exam-room" name="classroom" /></div>
            <div className="space-y-2"><Label htmlFor="exam-date">Tarih *</Label><Input id="exam-date" name="date" type="date" required /></div>
            <div className="space-y-2"><Label htmlFor="exam-day">Gün *</Label><Select name="day" required><SelectTrigger id="exam-day"><SelectValue placeholder="Gün seçin" /></SelectTrigger><SelectContent>{Object.values(DAY_NAMES).map((day) => <SelectItem key={day} value={day}>{day}</SelectItem>)}</SelectContent></Select></div>
            <div className="space-y-2"><Label htmlFor="exam-slot">Saat *</Label><Input id="exam-slot" name="timeSlot" placeholder="09:00-11:00" required /></div>
            <div className="space-y-2"><Label htmlFor="exam-supervisors">Gerekli gözetmen *</Label><Input id="exam-supervisors" name="requiredSupervisors" type="number" min="1" max="20" defaultValue="1" required /></div>
            <div className="space-y-2 sm:col-span-2"><Label htmlFor="exam-notes">Not</Label><Textarea id="exam-notes" name="notes" rows={3} /></div>
            <div className="flex justify-end gap-2 sm:col-span-2"><Button type="button" variant="outline" onClick={() => setExamDialog(false)}>Vazgeç</Button><Button type="submit" disabled={createExam.isPending}>{createExam.isPending && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}Sınavı kaydet</Button></div>
          </form>
        </DialogContent>
      </Dialog>
      <Dialog open={scheduleDialog} onOpenChange={setScheduleDialog}>
        <DialogTrigger asChild><Button variant="secondary">Program ekle</Button></DialogTrigger>
        <DialogContent>
          <DialogHeader><DialogTitle>Haftalık program kaydı</DialogTitle><DialogDescription>Çakışma kontrolü kayıt sırasında sunucuda yapılır.</DialogDescription></DialogHeader>
          <form className="space-y-4" onSubmit={submitSchedule}>
            <div className="space-y-2"><Label htmlFor="schedule-person">Araştırma görevlisi *</Label><Select name="assistantId" required disabled={people.isLoading}><SelectTrigger id="schedule-person"><SelectValue placeholder={people.isLoading ? 'Yükleniyor…' : 'Kişi seçin'} /></SelectTrigger><SelectContent>{people.data?.filter((person) => person.isActive && ['user', 'admin'].includes(person.role)).map((person) => <SelectItem key={person.id} value={person.id}>{person.name}</SelectItem>)}</SelectContent></Select>{people.isError && <p role="alert" className="text-sm text-destructive">Personel listesi alınamadı. Pencereyi kapatıp yeniden deneyin.</p>}</div>
            <div className="space-y-2"><Label htmlFor="schedule-day">Gün *</Label><Select name="dayOfWeek" required><SelectTrigger id="schedule-day"><SelectValue placeholder="Gün seçin" /></SelectTrigger><SelectContent>{Object.entries(DAY_NAMES).map(([key, day]) => <SelectItem key={key} value={key}>{day}</SelectItem>)}</SelectContent></Select></div>
            <div className="space-y-2"><Label htmlFor="schedule-slot">Saat *</Label><Input id="schedule-slot" name="timeSlot" placeholder="09:00-11:00" required /></div>
            <div className="space-y-2"><Label htmlFor="schedule-description">Ders veya açıklama *</Label><Input id="schedule-description" name="description" required /></div>
            <div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={() => setScheduleDialog(false)}>Vazgeç</Button><Button type="submit" disabled={createSchedule.isPending || people.isError}>{createSchedule.isPending && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}Kaydet</Button></div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )

  return (
    <div>
      <PageHeader title="Takvim" actions={actions} />

      <div role="group" aria-label="Takvim veri alanı" className="mb-6 inline-flex gap-1 rounded-control bg-surface-sunken p-1">
        {([['exams', 'Sınavlar'], ['schedule', 'Haftalık program']] as const).map(([key, label]) => (
          <button
            key={key}
            type="button"
            aria-pressed={domain === key}
            onClick={() => replaceParams({ domain: key === 'exams' ? null : 'schedule' })}
            className="pressable min-h-9 rounded-tag border border-transparent px-3 text-meta font-medium text-ink-muted hover:text-ink disabled:cursor-not-allowed disabled:opacity-50 aria-pressed:border-hairline aria-pressed:bg-surface aria-pressed:text-ink max-lg:min-h-11"
          >
            {label}
          </button>
        ))}
      </div>

      {domain === 'exams' ? (
        exams.isPending ? (
          <div role="status" aria-label="Sınavlar yükleniyor"><ListSkeleton /></div>
        ) : exams.isError ? (
          <ErrorBlock message={`Sınavlar yüklenemedi. ${exams.error.message}`} onRetry={() => exams.refetch()} />
        ) : exams.data.length === 0 ? (
          // K23: an Ar.Gör cannot add exams, so their empty calendar does not suggest it.
          <EmptyLine text={canManage ? 'Henüz sınav yok. Sınav ekle ile ilk sınavı ekleyin.' : 'Size atanmış bir sınav gözetmenliği yok.'} />
        ) : (
          <>
            <CalendarMonth exams={exams.data} viewerId={user.id} manager={canManage} linkDepartment={user.role === 'dekan' ? department : undefined} onReplace={replaceParams} />
            {schedule.isError && <p role="alert" className="mt-6 text-meta text-ink-muted">Haftalık program alınamadığı için sınav çakışmaları gösterilemiyor.</p>}
          </>
        )
      ) : schedule.isPending ? (
        <div role="status" aria-label="Haftalık program yükleniyor"><ListSkeleton /></div>
      ) : schedule.isError ? (
        <ErrorBlock message={`Haftalık program yüklenemedi. ${schedule.error.message}`} onRetry={() => schedule.refetch()} />
      ) : schedule.data.length ? (
        <div className="flex flex-col gap-8">
          {Object.entries(DAY_NAMES).map(([dayNumber, dayName]) => {
            const entries = schedule.data.filter((entry) => entry.dayOfWeek === Number(dayNumber))
            if (!entries.length) return null
            return (
              <section key={dayNumber} aria-label={dayName}>
                <SectionLabel>{dayName}</SectionLabel>
                <ul>
                  {entries.map((entry) => (
                    <li key={entry.id} className="group/entry flex items-center gap-3 border-b border-hairline py-3.5 last:border-transparent lg:py-2.5">
                      <span data-numeric="true" className="w-28 shrink-0 text-list-title tabular-nums">{entry.timeSlot}</span>
                      <span className="flex min-w-0 flex-1 flex-col gap-1">
                        <span className="truncate text-list-title text-ink">{entry.description}</span>
                        <span className="truncate text-meta text-ink-muted">{entry.assistant.name}</span>
                      </span>
                      {canManage && (
                        <Button type="button" variant="ghost" size="icon" className="text-danger" aria-label={`${entry.description} programını sil`} disabled={deleteSchedule.isPending} onClick={() => deleteSchedule.mutate(entry.id)}>
                          <Trash2 className="size-4" />
                        </Button>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            )
          })}
        </div>
      ) : (
        <EmptyLine text={canManage ? 'Haftalık program kaydı yok. Program ekle ile ekleyebilirsiniz.' : 'Haftalık program kaydı yok.'} />
      )}
    </div>
  )
}
