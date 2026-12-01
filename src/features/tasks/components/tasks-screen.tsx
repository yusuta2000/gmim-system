'use client'

import { useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useQueries } from '@tanstack/react-query'
import { ListFilter, Search } from 'lucide-react'
import { DecisionDialog, EmptyLine, ErrorBlock, ListSkeleton, PageHeader, Row, SectionLabel, useDesktopPointer } from '@/components/design-system'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { usePortalContext } from '@/components/app-shell/portal-context'
import { TaskFormDialog } from '@/features/tasks/components/task-form'
import { taskKeys } from '@/features/tasks/queries/task-keys'
import { useTaskReferenceData } from '@/features/tasks/queries/use-task-reference-data'
import { fetchTasks } from '@/features/tasks/queries/use-tasks'
import type { TaskDto, TaskFilters, TaskStatus } from '@/features/tasks/types'
import { formatDay, formatPoints, isWaiting, statusLabel, taskOrigin } from '@/lib/format'
import { FRESH } from '@/lib/query-freshness'
import { recordHref } from '@/lib/record-links'

const statusOptions: Array<{ value: TaskStatus | ''; label: string }> = [
  { value: '', label: 'Tüm durumlar' }, { value: 'pending', label: 'Onay bekliyor' }, { value: 'assigned', label: 'Yanıt bekliyor' }, { value: 'approved', label: 'Onaylandı' }, { value: 'rejected', label: 'Reddedildi' },
]

// The list in sections (canvas T 07, M 02). Waiting work first and whole; the rest is the paged history.
// A section's rows do not repeat its name as a tag (brief §9.9 K8).
type Section = { key: string; label?: string; statuses: TaskStatus[]; paged: boolean; tagged: boolean }
const ALL: TaskStatus[] = ['pending', 'assigned', 'approved', 'rejected']
function sectionsFor(manager: boolean, picked: TaskStatus | undefined): Section[] {
  if (picked) return [{ key: picked, statuses: [picked], paged: true, tagged: false }]
  if (manager) {
    return [
      { key: 'pending', label: 'Onay bekleyen', statuses: ['pending'], paged: false, tagged: false },
      { key: 'assigned', label: 'Yanıt bekleyen', statuses: ['assigned'], paged: false, tagged: false },
      { key: 'done', label: 'Son sonuçlananlar', statuses: ['approved', 'rejected'], paged: true, tagged: true },
    ]
  }
  return [
    { key: 'assigned', label: 'Yanıt bekleyen', statuses: ['assigned'], paged: false, tagged: false },
    { key: 'other', label: 'Diğer görevler', statuses: ALL.filter((status) => status !== 'assigned'), paged: true, tagged: true },
  ]
}

// Waiting sections are short by nature; the cap keeps one request bounded (the API allows 50).
const WAITING_SHOWN = 50

type Draft = { search: string; status: string; assistantId: string; categoryId: string; dateFrom: string; dateTo: string }
const FILTER_KEYS = ['search', 'status', 'assistantId', 'categoryId', 'dateFrom', 'dateTo'] as const

export function TasksScreen() {
  const { user, department } = usePortalContext()
  const manager = user.role !== 'user'
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const desktop = useDesktopPointer()
  const [formOpen, setFormOpen] = useState(false)
  const [filtersOpen, setFiltersOpen] = useState(false)

  const page = Math.max(1, Number(searchParams.get('page')) || 1)
  const current: Draft = {
    search: searchParams.get('search') || '',
    status: searchParams.get('status') || '',
    assistantId: manager ? searchParams.get('assistantId') || '' : '',
    categoryId: searchParams.get('categoryId') || '',
    dateFrom: searchParams.get('dateFrom') || '',
    dateTo: searchParams.get('dateTo') || '',
  }
  const picked = ALL.includes(current.status as TaskStatus) ? (current.status as TaskStatus) : undefined
  const base: Omit<TaskFilters, 'page'> = {
    search: current.search || undefined,
    assistantId: current.assistantId || undefined,
    categoryId: current.categoryId || undefined,
    dateFrom: current.dateFrom || undefined,
    dateTo: current.dateTo || undefined,
  }
  const sections = sectionsFor(manager, picked)
  const results = useQueries({
    queries: sections.map((section) => {
      const filters: TaskFilters = { ...base, statuses: section.statuses, page: section.paged ? page : 1, pageSize: section.paged ? 20 : WAITING_SHOWN }
      return { queryKey: taskKeys.list(department, filters), queryFn: () => fetchTasks(department, filters), staleTime: FRESH.short }
    }),
  })
  const references = useTaskReferenceData(department, manager)

  // Filters live in the address, so Back and a shared link restore them. The dekan's department stays.
  function applyFilters(updates: Partial<Record<(typeof FILTER_KEYS)[number] | 'page', string>>) {
    const next = new URLSearchParams(searchParams.toString())
    Object.entries(updates).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)))
    if (!('page' in updates)) next.delete('page')
    const query = next.toString()
    router.replace(query ? `${pathname}?${query}` : pathname)
  }
  const clearFilters = () => applyFilters(Object.fromEntries(FILTER_KEYS.map((key) => [key, ''])))

  const active = FILTER_KEYS.filter((key) => current[key])
  const hasFilters = active.length > 0
  const filterButtonLabel = active.length === 1 && picked
    ? statusLabel(picked, manager ? 'manager' : 'self', 'report')
    : active.length ? `Filtrele (${active.length})` : 'Filtrele'

  const pending = results.some((result) => result.isPending)
  const failed = results.find((result) => result.isError)
  const empty = !pending && !failed && results.every((result) => result.data?.items.length === 0)
  const recordDepartment = user.role === 'dekan' ? department : undefined

  return (
    <div className="w-full min-w-0 max-w-180">
      <PageHeader
        title="Görevler"
        actions={(
          <>
            {desktop === false && (
              <Button type="button" variant="secondary" onClick={() => setFiltersOpen(true)}>
                <ListFilter aria-hidden="true" />{filterButtonLabel}
              </Button>
            )}
            <Button type="button" onClick={() => setFormOpen(true)}>{manager ? 'Görev oluştur' : 'Görev bildir'}</Button>
          </>
        )}
      />

      {desktop && (
        <FilterFields
          key={searchParams.toString()}
          manager={manager}
          references={references}
          value={current}
          inline
          onChange={(patch) => applyFilters(patch)}
          onClear={hasFilters ? clearFilters : undefined}
        />
      )}

      <section aria-label="Görev kayıtları" className="flex min-w-0 flex-col gap-8 lg:gap-10">
        {pending ? (
          <ListSkeleton rows={5} />
        ) : failed ? (
          <ErrorBlock message="Görevler yüklenemedi. Bağlantınızı kontrol edip yeniden deneyin." onRetry={() => results.forEach((result) => { if (result.isError) result.refetch() })} />
        ) : empty ? (
          hasFilters ? (
            <p className="py-3.5 text-body text-ink-muted lg:py-2.5">
              Filtrelere uyan görev yok.{' '}
              <button type="button" onClick={clearFilters} className="font-medium text-dept-ink underline-offset-4 hover:underline">Tümünü göster</button>
            </p>
          ) : (
            <EmptyLine text="Henüz görev kaydı yok." />
          )
        ) : (
          sections.map((section, index) => {
            const data = results[index].data!
            if (data.items.length === 0) return null
            return (
              <div key={section.key} className="min-w-0">
                {section.label && <SectionLabel>{section.label}</SectionLabel>}
                <ul>
                  {data.items.map((task) => (
                    <TaskRow key={task.id} task={task} viewerId={user.id} manager={manager} tagged={section.tagged} href={recordHref('task', task.id, recordDepartment)} />
                  ))}
                </ul>
                {!section.paged && data.total > data.items.length && (
                  <p className="pt-2 text-meta text-ink-muted">{data.total - data.items.length} görev daha var; durum filtresiyle hepsini görün.</p>
                )}
                {section.paged && data.totalPages > 1 && (
                  <nav aria-label="Görev sayfaları" className="flex items-center justify-between gap-3 pt-3">
                    <p className="text-meta text-ink-muted">Sayfa {data.page} / {data.totalPages}</p>
                    <div className="flex gap-2">
                      <Button variant="secondary" disabled={data.page <= 1} onClick={() => applyFilters({ page: String(data.page - 1) })}>Önceki</Button>
                      <Button variant="secondary" disabled={data.page >= data.totalPages} onClick={() => applyFilters({ page: String(data.page + 1) })}>Sonraki</Button>
                    </div>
                  </nav>
                )}
              </div>
            )
          })
        )}
      </section>

      {desktop === false && (
        <PhoneFilters
          key={`${searchParams.toString()}:${filtersOpen}`}
          open={filtersOpen}
          onOpenChange={setFiltersOpen}
          manager={manager}
          references={references}
          value={current}
          onApply={(draft) => { applyFilters(draft); setFiltersOpen(false) }}
        />
      )}
      <TaskFormDialog open={formOpen} onOpenChange={setFormOpen} />
    </div>
  )
}

function TaskRow({ task, viewerId, manager, tagged, href }: { task: TaskDto; viewerId: string; manager: boolean; tagged: boolean; href: string }) {
  const own = task.assistantId === viewerId
  const waiting = isWaiting(task.status)
  const day = formatDay(task.date, waiting ? 'weekday' : 'short')
  return (
    <Row
      title={task.description}
      href={href}
      meta={manager && !own ? `${task.assistant.name}, ${day}` : day}
      value={formatPoints(task.points)}
      status={tagged ? task.status : undefined}
      perspective={own ? 'self' : 'manager'}
      origin={taskOrigin(task.source)}
    />
  )
}

type References = ReturnType<typeof useTaskReferenceData>

// The same fields inline on the desktop and in the phone's sheet. Inline (fine pointer) the date labels stay screen-reader
// only, as before: the desktop screen is unchanged (ADR-0009); the sheet shows them (an empty iOS date field is blank). Search is sent with Enter (or the sheet's Göster).
function FilterFields({ manager, references, value, inline = false, onChange, onClear }: { manager: boolean; references: References; value: Draft; inline?: boolean; onChange: (patch: Partial<Draft>) => void; onClear?: () => void }) {
  const [search, setSearch] = useState(value.search)
  const select = 'h-(--control-h) w-full min-w-0 rounded-control border border-control-border bg-surface px-3 text-body text-ink any-pointer-coarse:text-base'
  return (
    <form
      role="search"
      aria-label="Görev filtreleri"
      className={inline ? 'mb-8 grid min-w-0 grid-cols-[minmax(0,2fr)_repeat(2,minmax(0,1fr))] gap-2' : 'flex min-w-0 flex-col gap-3'}
      onSubmit={(event) => { event.preventDefault(); onChange({ search: search.trim() }) }}
    >
      <div className="relative min-w-0">
        <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-muted" />
        <Input
          aria-label="Görevlerde ara"
          type="search"
          enterKeyHint="search"
          value={search}
          onChange={(event) => { setSearch(event.target.value); if (!inline) onChange({ search: event.target.value }) }}
          className="pl-9"
          placeholder="Açıklamada ara"
        />
      </div>
      <select aria-label="Duruma göre filtrele" value={value.status} onChange={(event) => onChange({ status: event.target.value })} className={select}>
        {statusOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
      {manager && (
        <select aria-label="Kişiye göre filtrele" value={value.assistantId} onChange={(event) => onChange({ assistantId: event.target.value })} className={select}>
          <option value="">Tüm kişiler</option>
          {references.assistants.data?.map((assistant) => <option key={assistant.id} value={assistant.id}>{assistant.name}</option>)}
        </select>
      )}
      <select aria-label="Kategoriye göre filtrele" value={value.categoryId} onChange={(event) => onChange({ categoryId: event.target.value })} className={select}>
        <option value="">Tüm kategoriler</option>
        {references.categories.data?.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
      </select>
      <label className="flex min-w-0 flex-col gap-1.5 text-meta font-medium text-ink">
        <span className={inline ? 'sr-only' : undefined}>Başlangıç</span>
        <Input aria-label="Başlangıç tarihine göre filtrele" title="Başlangıç tarihi" type="date" value={value.dateFrom} max={value.dateTo || undefined} onChange={(event) => onChange({ dateFrom: event.target.value })} />
      </label>
      <label className="flex min-w-0 flex-col gap-1.5 text-meta font-medium text-ink">
        <span className={inline ? 'sr-only' : undefined}>Bitiş</span>
        <Input aria-label="Bitiş tarihine göre filtrele" title="Bitiş tarihi" type="date" value={value.dateTo} min={value.dateFrom || undefined} onChange={(event) => onChange({ dateTo: event.target.value })} />
      </label>
      {inline && onClear && (
        <Button type="button" variant="ghost" onClick={onClear} className="justify-self-start">Filtreleri temizle</Button>
      )}
    </form>
  )
}

// The phone's filter (canvas T 08): a bottom sheet holding a draft, applied together with Göster.
function PhoneFilters({ open, onOpenChange, manager, references, value, onApply }: { open: boolean; onOpenChange: (open: boolean) => void; manager: boolean; references: References; value: Draft; onApply: (draft: Draft) => void }) {
  const [draft, setDraft] = useState(value)
  const cleared: Draft = { search: '', status: '', assistantId: '', categoryId: '', dateFrom: '', dateTo: '' }
  const dirty = FILTER_KEYS.some((key) => draft[key])
  return (
    <DecisionDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Filtrele"
      actions={{ primary: { label: 'Göster', onClick: () => onApply({ ...draft, search: draft.search.trim() }) } }}
    >
      <FilterFields manager={manager} references={references} value={draft} onChange={(patch) => setDraft((prev) => ({ ...prev, ...patch }))} />
      {dirty && <Button type="button" variant="ghost" className="self-start" onClick={() => onApply(cleared)}>Filtreleri temizle</Button>}
    </DecisionDialog>
  )
}
