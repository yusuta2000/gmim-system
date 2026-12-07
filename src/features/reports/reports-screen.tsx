'use client'

import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ChevronRight } from 'lucide-react'
import { ActionBar, DecisionDialog, EmptyLine, ErrorBlock, FormError, ListSkeleton, notify, PageHeader, Row, SectionLabel } from '@/components/design-system'
import { usePortalContext } from '@/components/app-shell/portal-context'
import { Button } from '@/components/ui/button'
import { SegmentedSwitch } from '@/components/design-system/segmented-switch'
import { CHANGELOG } from '@/features/reports/changelog'
import type { ExamSupervisionReport, ReportGroup, ReportTask } from '@/features/reports/exam-supervision-report'
import type { FixAction, FixPlan } from '@/features/reports/fix-plan'
import { reportKeys } from '@/features/reports/queries/report-keys'
import { apiFetch } from '@/lib/api-client'
import { formatDay } from '@/lib/format'
import { invalidateFor } from '@/lib/query-invalidation'

const STATUS: Record<string, string> = { approved: 'Kabul edildi', assigned: 'Kişinin yanıtı bekleniyor', pending: 'Temsilci onayı bekleniyor' }
const dateLabel = (day: string) => formatDay(day, 'long')

// Headings run h1 (page) → h2 (a section, an entry, a list) → h3 (a group or a part of an entry), never skipping a level.
function TaskLine({ task }: { task: ReportTask }) {
  return (
    <Row
      title={task.description}
      meta={[task.hoursWorked, STATUS[task.status] ?? task.status].filter(Boolean).join(', ')}
      detail={[task.fromCalendar ? "Takvim'den girilmiş" : 'Görevler ekranından girilmiş', task.categoryName && `Barem: ${task.categoryName}`].filter(Boolean).join('\n')}
      value={`${task.points} puan`}
    />
  )
}

function Groups({ groups, empty }: { groups: ReportGroup[]; empty: string }) {
  if (!groups.length) return <EmptyLine text={empty} />
  return (
    <div className="flex flex-col gap-5">
      {groups.map((group) => (
        <div key={`${group.assistantName}-${group.day}`}>
          <h3 className="text-label text-ink">{group.assistantName}, {dateLabel(group.day)}</h3>
          {group.crossDate && <p className="text-meta">Aynı ders farklı tarihle de girilmiş.</p>}
          <ul className="mt-1">{group.tasks.map((task) => <TaskLine key={task.id} task={task} />)}</ul>
        </div>
      ))}
    </div>
  )
}

function SupervisionChecklist() {
  const { department } = usePortalContext()
  const report = useQuery({
    queryKey: reportKeys.examSupervision(department),
    queryFn: () => apiFetch<ExamSupervisionReport>(`/api/reports/exam-supervision?department=${department}`),
  })

  if (report.isPending) return <ListSkeleton />
  if (report.isError) return <ErrorBlock message="Rapor alınamadı." onRetry={() => report.refetch()} />
  const data = report.data
  return (
    <div className="flex flex-col gap-8">
      <p className="text-body">
        Bu liste hiçbir kaydı değiştirmez. {department} bölümünde {data.checkedTasks} sınav/gözetmenlik görevi incelendi. Düzeltmeleri Görevler ekranından elle yapın: fazla görevi silerseniz yalnız o görevin puanı düşer.
      </p>
      <section>
        <SectionLabel>1. Olası çift kayıt ({data.duplicates.length})</SectionLabel>
        <p className="mb-3 text-meta">Aynı kişiye aynı gün aynı sınav için birden fazla görev yazılmış. Sınav hem Görevler ekranından hem Takvim'den girilmiş olabilir; fazla olanı silmeniz gerekir.</p>
        <Groups groups={data.duplicates} empty="Olası çift kayıt bulunmadı." />
      </section>
      <section>
        <SectionLabel>2. Barem önerisinden farklı puanlı takvim görevleri ({data.mismatches.length})</SectionLabel>
        <p className="mb-3 text-meta">Eskiden Takvim'den atanan her gözetmenliğe 4 puan yazılıyordu. Önerilen barem, sınavın gününe, saatine ve dersine göre sistemin bugün seçeceği barem kalemidir. Son karar temsilcinindir.</p>
        {data.mismatches.length ? (
          <ul className="flex flex-col gap-4">
            {data.mismatches.map((row) => (
              <li key={row.task.id} className="list-none">
                <h3 className="text-label text-ink">{row.assistantName}, {row.exam.courseName || row.exam.courseCode} sınavı</h3>
                <p className="text-meta">{dateLabel(row.day)}, {row.exam.timeSlot}</p>
                <p className="mt-1 text-body">
                  Yazılan puan: {row.task.points} ({STATUS[row.task.status] ?? row.task.status}). Bu sınav için önerilen barem: {row.suggested.name}, {row.suggested.points} puan. Fark: {row.suggested.points > row.task.points ? `${row.suggested.points - row.task.points} puan eksik yazılmış` : `${row.task.points - row.suggested.points} puan fazla yazılmış`}.
                </p>
              </li>
            ))}
          </ul>
        ) : <EmptyLine text="Farklı puanlı takvim görevi bulunmadı." />}
      </section>
      <section>
        <SectionLabel>3. Aynı gün birden fazla sınav ({data.sameDay.length})</SectionLabel>
        <p className="mb-3 text-meta">Aynı kişinin aynı gün farklı sınavlarda görevi var. Bu genelde normaldir, sadece kontrol için listelenir.</p>
        <Groups groups={data.sameDay} empty="Aynı gün birden fazla sınavı olan yok." />
      </section>
    </div>
  )
}

const KIND_LABEL: Record<string, string> = { duplicate: 'Çift kayıt', duplicateDifferentDate: 'Olası çift kayıt (tarihler farklı)', wrongPoints: 'Yanlış puan', wrongPointsPending: 'Yanlış puan (henüz kabul edilmedi)' }
const signed = (value: number) => (value > 0 ? `+${value}` : `${value}`)
const pointsLabel = (value: number) => (value === 0 ? 'puan değişmez' : `${signed(value)} puan`)

const actionEffect = (action: FixAction) => action.fix.type === 'delete' ? 'Fazla görevi siler.' : `Görevin puanını ${action.fix.expectedPoints} puandan ${action.fix.points} puana, baremini "${action.fix.categoryName}" olarak düzeltir.`
const actionDetail = (action: FixAction) => [`Sorun: ${action.problem}`, `Düğme ne yapar: ${actionEffect(action)}`, 'Elle yapmak için:', ...action.steps.map((step, index) => `${index + 1}. ${step}`)].join('\n')

// The selection pattern of Onaylar: selectable rows, one bar with the decision, a dialog that shows the effect first.
function FixPlanView() {
  const { user: { department } } = usePortalContext()
  const queryClient = useQueryClient()
  const [choices, setChoices] = useState<Map<string, boolean>>(new Map())
  const [confirmation, setConfirmation] = useState<FixAction[] | null>(null)
  const [skipped, setSkipped] = useState<{ action: FixAction; reason: string }[]>([])
  const plan = useQuery({
    queryKey: reportKeys.fixPlan(),
    queryFn: () => apiFetch<FixPlan>('/api/reports/fix-plan'),
  })
  const apply = useMutation({
    mutationFn: (confirmed: FixAction[]) => apiFetch<{ message: string; skipped: { taskId: string; reason: string }[] }>('/api/reports/fix-plan/apply', {
      method: 'POST', json: { rows: confirmed.map(({ taskId, impactToken }) => ({ taskId, impactToken })) },
    }),
    onSuccess: async (data, confirmed) => {
      setConfirmation(null)
      setChoices(new Map())
      const reasons = new Map(data.skipped.map(({ taskId, reason }) => [taskId, reason]))
      setSkipped(confirmed.flatMap((action) => reasons.has(action.taskId) ? [{ action, reason: reasons.get(action.taskId)! }] : []))
      // What was skipped is told with what was done, in one notice, after the server answered.
      notify(data.skipped.length ? `${data.message} Atlananlar: ${[...new Set(data.skipped.map((item) => item.reason))].join('; ')}` : data.message)
      await invalidateFor(queryClient, 'fixPlanApplied', department)
    },
  })

  if (plan.isPending) return <ListSkeleton />
  const data = plan.data
  if (!data) return <ErrorBlock message="Düzeltme planı alınamadı." onRetry={() => plan.refetch()} />
  // Rows that need a human check start unselected; a click overrides the default.
  const isChecked = (action: FixAction) => choices.get(action.taskId) ?? !action.needsReview
  const selected = data.actions.filter(isChecked)
  const confirmedPeople = [...(confirmation ?? []).reduce((map, action) => map.set(action.assistantName, (map.get(action.assistantName) ?? 0) + action.pointChange), new Map<string, number>())]
  const toggle = (action: FixAction) => setChoices((current) => new Map(current).set(action.taskId, !isChecked(action)))
  const reviewCount = data.actions.filter((action) => action.needsReview).length

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2 text-body">
        <p>Bu sayfayı yalnız yetkili hesaplar görür.</p>
        <p>
          {dateLabel(data.since)} tarihinden bugüne kadar olan gözetmenlik kayıtlarına bakıldı. Sistemde iki hata vardı: Takvim'den atanan her gözetmenliğe sınav ne olursa olsun 4 puan yazılıyordu, ve aynı sınav hem Görevler ekranından hem Takvim'den girildiğinde kişi iki kez puan alabiliyordu.
        </p>
        <p>
          Aşağıda her hatalı kayıt için sorun ve önerilen düzeltme yazıyor. Doğru bulduğunuz satırları işaretli bırakıp "Seçilenleri düzelt" düğmesine basarsanız sistem bunları sizin yerinize uygular; yanlış bulduğunuz satırın işaretini kaldırın. Puanı düzeltilen kişiye bildirim gider ve görevin notuna kimin, ne zaman, kaç puandan kaç puana düzelttiği yazılır.
          {reviewCount > 0 && <> "Kontrol edin" etiketli {reviewCount} satır işaretsiz gelir: aynı ders iki farklı tarihle girilmiş, büyük olasılıkla aynı sınav ama emin olmak için bakmanız gerekir. Aynı sınavsa işaretleyin.</>}
        </p>
      </div>
      {skipped.length > 0 && (
        <section>
          <SectionLabel>Atlanan kayıtlar ({skipped.length})</SectionLabel>
          <ul>
            {skipped.map(({ action, reason }) => <Row key={action.taskId} title={`${action.assistantName}, ${dateLabel(action.day)}`} meta={reason} detail={action.problem} />)}
          </ul>
        </section>
      )}
      {data.actions.length === 0 ? (
        <EmptyLine text="Bu tarihten sonra düzeltilmesi gereken bir kayıt bulunmadı." />
      ) : (
        <>
          <section>
            <SectionLabel>Kişi bazında özet</SectionLabel>
            <p className="mb-2 text-meta">Tüm düzeltmeler yapılırsa kişinin toplam puanındaki değişim.</p>
            <ul>
              {data.people.map((person) => <Row key={person.assistantName} title={person.assistantName} meta={`${person.actions} düzeltme`} value={pointsLabel(person.pointChange)} />)}
            </ul>
          </section>
          <section>
            <SectionLabel>Yapılacak düzeltmeler ({data.actions.length})</SectionLabel>
            <div className="mb-2 flex flex-wrap gap-2">
              <Button type="button" variant="secondary" onClick={() => setChoices(new Map(data.actions.map((action) => [action.taskId, true])))}>Hepsini seç</Button>
              <Button type="button" variant="secondary" onClick={() => setChoices(new Map(data.actions.map((action) => [action.taskId, false])))}>Seçimi kaldır</Button>
            </div>
            <ul>
              {data.actions.map((action) => (
                <Row
                  key={action.taskId}
                  title={`${action.assistantName}, ${dateLabel(action.day)}`}
                  meta={[KIND_LABEL[action.kind], action.needsReview && 'Kontrol edin'].filter(Boolean).join(', ')}
                  detail={actionDetail(action)}
                  value={pointsLabel(action.pointChange)}
                  numericValue={action.pointChange !== 0}
                  selectable
                  selected={isChecked(action)}
                  onSelectedChange={() => toggle(action)}
                />
              ))}
            </ul>
            <div className="mt-6">
              <ActionBar
                note={`${selected.length} kayıt seçili`}
                primary={{ label: `Seçilenleri düzelt (${selected.length})`, disabled: !selected.length, onClick: () => setConfirmation(selected) }}
              />
            </div>
          </section>
        </>
      )}
      <DecisionDialog
        open={confirmation !== null}
        onOpenChange={(open) => { if (!open) { setConfirmation(null); apply.reset() } }}
        title={`${confirmation?.length ?? 0} kayıt düzeltilsin mi?`}
        description="Kişilerin toplam puanı aşağıdaki gibi değişecek. Dönemi kapanmış veya bu arada değişmiş kayıtlar atlanır."
        actions={{ danger: true, primary: { label: 'Düzelt', pending: apply.isPending, onClick: () => { if (confirmation) void apply.mutateAsync(confirmation).catch(() => undefined) } } }}
      >
        <ul className="flex flex-col gap-1.5 text-body">
          {confirmedPeople.map(([name, change]) => <li key={name} className="flex list-none justify-between gap-3"><span className="min-w-0 wrap-anywhere">{name}</span><span className="shrink-0 tabular-nums">{pointsLabel(change)}</span></li>)}
        </ul>
        <ul>
          {confirmation?.map((action) => <Row key={action.taskId} title={`${action.assistantName}, ${dateLabel(action.day)}`} meta={action.problem} detail={actionEffect(action)} />)}
        </ul>
        {apply.isError && <FormError>{apply.error.message}</FormError>}
      </DecisionDialog>
    </div>
  )
}

// One entry per release, the newest open and the others closed, each with its day and kind in view.
function Changelog() {
  return (
    <div>
      {CHANGELOG.map((entry, index) => (
        <details key={entry.id} open={index === 0} className="group border-b border-hairline py-3.5 last:border-transparent lg:py-2.5">
          <summary className="flex min-h-11 cursor-pointer list-none items-start gap-2 [&::-webkit-details-marker]:hidden">
            <ChevronRight aria-hidden="true" strokeWidth={1.75} className="mt-0.5 size-5 shrink-0 text-ink-muted transition-transform duration-(--dur-micro) group-open:rotate-90 motion-reduce:transition-none lg:size-[18px]" />
            <span className="flex min-w-0 flex-col gap-1">
              <h2 className="text-list-title wrap-anywhere">{entry.title}</h2>
              <span className="text-meta">{dateLabel(entry.date)}, {entry.type === 'major' ? 'Majör' : 'Minör'}</span>
            </span>
          </summary>
          <div className="mt-3 flex flex-col gap-5 pl-7">
            <p className="text-body">{entry.summary}</p>
            {entry.added.length > 0 && <section><SectionLabel level={3} className="mb-1">Eklenenler</SectionLabel><ul className="list-disc space-y-1 pl-5 text-body">{entry.added.map((item) => <li key={item}>{item}</li>)}</ul></section>}
            {entry.fixed.length > 0 && (
              <section>
                <SectionLabel level={3} className="mb-1">Düzeltilen sorunlar</SectionLabel>
                <ul className="flex flex-col gap-3">{entry.fixed.map((item) => <li key={item.before} className="list-none text-body"><p><span className="text-ink-muted">Eskiden:</span> {item.before}</p><p className="mt-1"><span className="text-ink-muted">Şimdi:</span> {item.after}</p></li>)}</ul>
              </section>
            )}
            {entry.howTo.length > 0 && <section><SectionLabel level={3} className="mb-1">Nasıl kullanılır</SectionLabel><ol className="list-decimal space-y-1 pl-5 text-body">{entry.howTo.map((item) => <li key={item}>{item}</li>)}</ol></section>}
          </div>
        </details>
      ))}
    </div>
  )
}

type ReportView = 'changes' | 'supervision' | 'fix-plan'

export function ReportsScreen({ showFixPlan = false }: { showFixPlan?: boolean }) {
  const [view, setView] = useState<ReportView>('changes')
  const views: { key: ReportView; label: string }[] = [
    { key: 'changes', label: 'Değişiklikler' },
    { key: 'supervision', label: 'Gözetmenlik kontrol listesi' },
    ...(showFixPlan ? [{ key: 'fix-plan' as const, label: 'Düzeltme planı' }] : []),
  ]
  return (
    <div>
      <PageHeader title="Raporlar" meta="Sistemde yapılan değişiklikler ve kontrol listeleri." />
      <SegmentedSwitch label="Rapor" options={views} value={view} onChange={setView} className="w-fit max-w-full flex-wrap" />
      {/* The change text is a reading block; the checklists are lists and fill the panel (ADR-0017 1-A). */}
      <div className="mt-6">
        {view === 'changes' && <div className="max-w-(--read-w)"><Changelog /></div>}
        {view === 'supervision' && <SupervisionChecklist />}
        {view === 'fix-plan' && showFixPlan && <FixPlanView />}
      </div>
    </div>
  )
}
