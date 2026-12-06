'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useQueries } from '@tanstack/react-query'
import { ListFilter, Search } from 'lucide-react'
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from '@ui-sdk/react/popover'
import { DecisionDialog, EmptyLine, ErrorBlock, Field, fieldControl, ListSkeleton, PageHeader, Row, SectionLabel, useDesktopPointer } from '@/components/design-system'
import { SegmentedSwitch } from '@/components/design-system/segmented-switch'
import { Button } from '@/components/ui/button'
import { usePortalContext } from '@/components/app-shell/portal-context'
import { useRecordLink, useRecordNavigationSession, useRecordReturn } from '@/components/entity/record-navigation-context'
import { TaskCompose } from '@/features/tasks/components/task-compose'
import { taskListPlan, type TaskFilterDraft as Draft } from '@/features/tasks/queries/task-list-plan'
import { useTaskReferenceData } from '@/features/tasks/queries/use-task-reference-data'
import type { TaskDto, TaskStatus } from '@/features/tasks/types'
import { formatDay, formatPoints, isWaiting, statusLabel, taskOrigin } from '@/lib/format'
import { recordHref } from '@/lib/record-links'
import { cn } from '@/lib/utils'

const statusOptions: Array<{ value: TaskStatus | ''; label: string }> = [
  { value: '', label: 'Tüm durumlar' }, { value: 'pending', label: 'Onay bekliyor' }, { value: 'assigned', label: 'Yanıt bekliyor' }, { value: 'approved', label: 'Onaylandı' }, { value: 'rejected', label: 'Reddedildi' },
]

const FILTER_KEYS = ['search', 'status', 'assistantId', 'categoryId', 'dateFrom', 'dateTo'] as const
// On the desktop the status is the view row's tabs and the search its field; the Filtrele surface holds the rest.
const SURFACE_KEYS = ['assistantId', 'categoryId', 'dateFrom', 'dateTo'] as const
const statusTabs = statusOptions.map((option) => ({ key: option.value, label: option.value ? option.label : 'Tümü' }))

export function TasksScreen() {
  const { user, department } = usePortalContext()
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const desktop = useDesktopPointer()
  const navigation = useRecordNavigationSession()
  const returnTo = useRecordReturn()
  const [formOpen, setFormOpen] = useState(false)
  const [filtersOpen, setFiltersOpen] = useState(false)

  const { manager, current, picked, sections } = taskListPlan(department, user.role, searchParams)
  const results = useQueries({ queries: sections.map((section) => section.query) })
  const references = useTaskReferenceData(department, manager, current)

  // Filters live in the address, so Back and a shared link restore them. The dekan's department stays.
  function applyFilters(updates: Partial<Record<(typeof FILTER_KEYS)[number] | 'page', string>>) {
    const next = new URLSearchParams(searchParams.toString())
    Object.entries(updates).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)))
    if (!('page' in updates)) next.delete('page')
    const query = next.toString()
    const href = query ? `${pathname}?${query}` : pathname
    if (!navigation?.replaceAddress(href)) router.replace(href)
  }
  const clearFilters = () => applyFilters(Object.fromEntries(FILTER_KEYS.map((key) => [key, ''])))

  const active = FILTER_KEYS.filter((key) => current[key])
  const hasFilters = active.length > 0
  const filterButtonLabel = active.length === 1 && picked
    ? statusLabel(picked, manager ? 'manager' : 'self', 'report')
    : active.length ? `Filtrele (${active.length})` : 'Filtrele'

  const held = SURFACE_KEYS.filter((key) => current[key]).length

  const pending = results.some((result) => result.isPending)
  const failed = results.find((result) => result.isError)
  const empty = !pending && !failed && results.every((result) => result.data?.items.length === 0)
  const recordDepartment = user.role === 'dekan' ? department : undefined
  const taskFilters = new URLSearchParams()
  for (const key of [...FILTER_KEYS, 'page']) {
    const value = searchParams.get(key)
    if (value) taskFilters.set(key, value)
  }
  function taskHref(id: string) {
    const href = recordHref('task', id, recordDepartment)
    return taskFilters.size ? `${href}${recordDepartment ? '&' : '?'}${taskFilters}` : href
  }

  return (
    <div className="w-full min-w-0">
      <PageHeader
        title="Görevler"
        view={desktop ? (
          <>
            <SegmentedSwitch label="Durum" compact options={statusTabs} value={picked ?? ''} onChange={(status) => applyFilters({ status })} />
            <div className="flex min-w-0 items-center gap-2">
              <SearchField key={current.search} value={current.search} onSearch={(search) => applyFilters({ search })} />
              <Popover>
                <PopoverTrigger render={<Button type="button" variant="secondary" />}>
                  <ListFilter aria-hidden="true" />{held ? `Filtrele (${held})` : 'Filtrele'}
                </PopoverTrigger>
                <PopoverContent
                  side="bottom"
                  align="end"
                  sideOffset={8}
                  collisionPadding={16}
                  className="z-50 flex w-80 max-w-[calc(100vw-2*var(--shell-gap))] flex-col gap-3 surface-float p-4 text-ink outline-hidden"
                >
                  <PopoverTitle className="text-list-title">Filtrele</PopoverTitle>
                  <FilterFields
                    manager={manager}
                    references={references}
                    value={current}
                    surface
                    onChange={(patch) => applyFilters(patch)}
                    onClear={held ? () => applyFilters(Object.fromEntries(SURFACE_KEYS.map((key) => [key, '']))) : undefined}
                  />
                </PopoverContent>
              </Popover>
            </div>
          </>
        ) : undefined}
        actions={(
          <>
            {pathname === '/tasks' && returnTo && (
              <Link href={returnTo.href} onClick={returnTo.onClick} className="inline-flex min-h-11 items-center text-body text-dept-ink underline-offset-3 hover:underline lg:min-h-8">
                {returnTo.label} ekranına dön
              </Link>
            )}
            {desktop === false && (
              <Button type="button" variant="secondary" onClick={() => setFiltersOpen(true)}>
                <ListFilter aria-hidden="true" />{filterButtonLabel}
              </Button>
            )}
            {/* On the phone the bar's pencil opens the same window, so the page does not repeat it. */}
            <Button type="button" onClick={() => setFormOpen(true)} className="max-lg:hidden">{manager ? 'Görev oluştur' : 'Görev bildir'}</Button>
          </>
        )}
      />

      <section aria-label="Görev kayıtları" className="flex min-w-0 flex-col gap-8 lg:gap-10">
        {pending ? (
          <ListSkeleton rows={5} />
        ) : failed ? (
          <ErrorBlock message="Görevler alınamadı. Bağlantınızı kontrol edip yeniden deneyin." onRetry={() => results.forEach((result) => { if (result.isError) result.refetch() })} />
        ) : empty ? (
          hasFilters ? (
            <p className="py-3.5 text-body text-ink-muted lg:py-2.5">
              Filtrelere uyan görev yok.{' '}
              <button type="button" onClick={clearFilters} className="text-dept-ink underline-offset-4 hover:underline">Tümünü göster</button>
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
                    <TaskRow key={task.id} task={task} viewerId={user.id} manager={manager} tagged={section.tagged} href={taskHref(task.id)} replace={pathname !== '/tasks'} />
                  ))}
                </ul>
                {!section.paged && data.total > data.items.length && (
                  <p className="pt-2 text-meta">{data.total - data.items.length} görev daha var; durum filtresiyle hepsini görün.</p>
                )}
                {section.paged && data.totalPages > 1 && (
                  <nav aria-label="Görev sayfaları" className="flex items-center justify-between gap-3 pt-3">
                    <p className="text-meta">Sayfa {data.page} / {data.totalPages}</p>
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
      <TaskCompose open={formOpen} onOpenChange={setFormOpen} />
    </div>
  )
}

function TaskRow({ task, viewerId, manager, tagged, href, replace }: { task: TaskDto; viewerId: string; manager: boolean; tagged: boolean; href: string; replace: boolean }) {
  const { href: target, ...linkProps } = useRecordLink(href, `task:${task.id}`, replace ? 'replace' : 'open')
  const own = task.assistantId === viewerId
  const waiting = isWaiting(task.status)
  const day = formatDay(task.date, waiting ? 'weekday' : 'short')
  return (
    <Row
      title={task.description}
      href={target}
      linkProps={linkProps}
      meta={manager && !own ? `${task.assistant.name}, ${day}` : day}
      value={formatPoints(task.points)}
      status={tagged ? task.status : undefined}
      perspective={own ? 'self' : 'manager'}
      origin={taskOrigin(task.source)}
    />
  )
}

type References = ReturnType<typeof useTaskReferenceData>

// The phone's sheet holds every filter as a draft; the desktop Filtrele surface holds person, category and dates and
// writes each change at once (the view row has the status and the search). Both draw the date labels: an empty date
// field shows no hint of what it is for (an empty iOS date field is blank).
function FilterFields({ manager, references, value, surface = false, onChange, onClear }: { manager: boolean; references: References; value: Draft; surface?: boolean; onChange: (patch: Partial<Draft>) => void; onClear?: () => void }) {
  return (
    <form
      role="search"
      aria-label="Görev filtreleri"
      className="flex min-w-0 flex-col gap-3"
      onSubmit={(event) => event.preventDefault()}
    >
      {!surface && (
        <>
          <div className="relative min-w-0">
            <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-muted" />
            <input
              aria-label="Görevlerde ara"
              type="search"
              enterKeyHint="search"
              value={value.search}
              onChange={(event) => onChange({ search: event.target.value })}
              className={cn(fieldControl, 'pl-9')}
              placeholder="Açıklamada ara"
            />
          </div>
          <select aria-label="Duruma göre filtrele" value={value.status} onChange={(event) => onChange({ status: event.target.value })} className={fieldControl}>
            {statusOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        </>
      )}
      {manager && (
        <select aria-label="Kişiye göre filtrele" value={value.assistantId} onChange={(event) => onChange({ assistantId: event.target.value })} className={fieldControl}>
          <option value="">Tüm kişiler</option>
          {references.assistants.data?.map((assistant) => <option key={assistant.id} value={assistant.id}>{assistant.name}</option>)}
        </select>
      )}
      <select aria-label="Kategoriye göre filtrele" value={value.categoryId} onChange={(event) => onChange({ categoryId: event.target.value })} className={fieldControl}>
        <option value="">Tüm kategoriler</option>
        {references.categories.data?.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
      </select>
      <Field label="Başlangıç">
        {(control) => <input {...control} aria-label="Başlangıç tarihine göre filtrele" title="Başlangıç tarihi" type="date" value={value.dateFrom} max={value.dateTo || undefined} onChange={(event) => onChange({ dateFrom: event.target.value })} className={fieldControl} />}
      </Field>
      <Field label="Bitiş">
        {(control) => <input {...control} aria-label="Bitiş tarihine göre filtrele" title="Bitiş tarihi" type="date" value={value.dateTo} min={value.dateFrom || undefined} onChange={(event) => onChange({ dateTo: event.target.value })} className={fieldControl} />}
      </Field>
      {surface && onClear && (
        <Button type="button" variant="ghost" onClick={onClear} className="self-start">Filtreleri temizle</Button>
      )}
    </form>
  )
}

// The text typed but not yet sent lives on this history entry, so it is there again when the person comes back from a
// record (spec E3.5 "Durum ve odak", G18). A sent search is in the address.
const SEARCH_DRAFT = 'tasksSearchDraft'

// The desktop view row's search: sent with Enter, so the list does not reload on every letter.
function SearchField({ value, onSearch }: { value: string; onSearch: (search: string) => void }) {
  const [search, setDraft] = useState(() => (window.history.state?.[SEARCH_DRAFT] as string | undefined) ?? value)
  function setSearch(text: string) {
    setDraft(text)
    window.history.replaceState({ ...window.history.state, [SEARCH_DRAFT]: text }, '')
  }
  return (
    <form role="search" aria-label="Görevlerde arama" className="relative w-56 min-w-0" onSubmit={(event) => { event.preventDefault(); onSearch(search.trim()) }}>
      <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-muted" />
      <input
        aria-label="Görevlerde ara"
        type="search"
        enterKeyHint="search"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        className={cn(fieldControl, 'pl-9')}
        placeholder="Açıklamada ara"
      />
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
