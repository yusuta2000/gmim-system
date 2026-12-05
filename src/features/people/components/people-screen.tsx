'use client'

import { useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { usePathname } from 'next/navigation'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { MoreHorizontal, Search, X } from 'lucide-react'
import { DecisionDialog, EmptyLine, ErrorBlock, Field, fieldControl, FormError, ListSkeleton, Menu, PageHeader, QueueLayout, RecordSkeleton, Row, SectionLabel, notify, useQueueSplit, type MenuItem } from '@/components/design-system'
import { Button } from '@/components/ui/button'
import { portalHref, usePortalContext } from '@/components/app-shell/portal-context'
import { useRecordLinks } from '@/components/entity/record-navigation-context'
import { PersonnelPane } from '@/features/people/components/personnel-pane'
import { PersonnelRecordPage } from '@/features/people/components/personnel-record-page'
import { canChangeRole, canManageAccount } from '@/lib/authorization/roles'
import { usePeople } from '@/features/people/queries/use-people'
import type { PersonDto } from '@/features/people/types'
import { apiFetch } from '@/lib/api-client'
import { istanbulDay, roleLabel, type Role } from '@/lib/format'
import { invalidateFor, type InvalidationEvent } from '@/lib/query-invalidation'
import { personnelRecordHref, personnelRecordId } from '@/lib/record-links'

type Message = { message: string }

const byName = (a: PersonDto, b: PersonDto) => a.name.localeCompare(b.name, 'tr')

// Personel (E3, ADR-0028 madde 5): a directory. On a wide window with a mouse (useQueueSplit) the people on the left and
// the selected person's record on the right (QueueLayout, as Onaylar); the selection is the record's own address
// (/people/<id>), replaced, never pushed, and this list stays mounted while the person changes (the shared layout of
// the Personel pages). Without a person in the address the first active one is shown, not written. Narrower or by touch
// the list and the record are pages of their own: a row opens the record as a step in history.
// Order: active Ar.Gör and Temsilci, then Bölüm yönetimi (not in the order), then passive people. Every account action
// sits in the row's "⋯" menu with Kaldır last, behind a danger dialog. Contact details are here because the screen and
// its API are for managers only (ADR-0002).
export function PeopleScreen({ children }: { children?: React.ReactNode }) {
  const { department, user } = usePortalContext()
  const pathname = usePathname()
  const split = useQueueSplit()
  const selectedId = personnelRecordId(pathname) ?? null
  const people = usePeople(department)
  const queryClient = useQueryClient()
  const [adding, setAdding] = useState(false)
  const [passwordFor, setPasswordFor] = useState<PersonDto | null>(null)
  const [removing, setRemoving] = useState<PersonDto | null>(null)
  const [dutiesFor, setDutiesFor] = useState<PersonDto | null>(null)
  const [query, setQuery] = useState('')
  const list = useRef<HTMLDivElement>(null)
  const recordLink = useRecordLinks()

  const refresh = (event: InvalidationEvent) => invalidateFor(queryClient, event, department)
  const toggleActive = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) => apiFetch<Message>('/api/toggle-active', { method: 'PUT', json: { assistantId: id, isActive } }),
    onSuccess: async (data) => { notify(data.message); await refresh('peopleChanged') },
  })
  const toggleRole = useMutation({
    mutationFn: (id: string) => apiFetch<Message>('/api/toggle-role', { method: 'PUT', json: { assistantId: id } }),
    onSuccess: async (data) => { notify(data.message); await refresh('roleOrDutyChanged') },
  })
  const removePerson = useMutation({
    mutationFn: (id: string) => apiFetch<Message>(`/api/remove-assistant?id=${encodeURIComponent(id)}`, { method: 'DELETE' }),
    onSuccess: async (data) => { notify(data.message); setRemoving(null); await refresh('personRemoved') },
  })
  const rowError = toggleActive.error ?? toggleRole.error

  const found = (person: PersonDto) => !query.trim() || person.name.toLocaleLowerCase('tr').includes(query.trim().toLocaleLowerCase('tr'))
  const all = people.data ?? []
  const ranked = (person: PersonDto) => ['admin', 'user'].includes(person.role)
  const active = all.filter((person) => ranked(person) && person.isActive).sort(byName)
  const managers = all.filter((person) => !ranked(person)).sort(byName)
  const passive = all.filter((person) => ranked(person) && !person.isActive).sort(byName)
  const shownId = split ? selectedId ?? active[0]?.id ?? null : null
  const meta = (person: PersonDto) => [roleLabel(person.role as Role, department), person.email].filter(Boolean).join(', ')
  const open = (person: PersonDto) => personnelRecordHref(person.id, user.role === 'dekan' ? department : undefined)
  // Beside the list a choice replaces the address (ADR-0024 madde 3); as its own page the record is a step.
  const profileLink = (person: PersonDto) => recordLink(open(person), `personnel:${person.id}`, split ? 'replace' : 'open')

  function actionsFor(person: PersonDto): MenuItem[] {
    const manageable = canManageAccount(user.role, person.role)
    // Spec 2026-12-03 §3: the person's own calendar (exams, tasks, lessons), from the Takvim's person picker.
    const items: MenuItem[] = [{ label: 'Takvimini gör', href: portalHref(`/calendar?date=${istanbulDay()}&person=${encodeURIComponent(person.id)}`, user, department) }]
    if (manageable) items.push({ label: 'Parola sıfırla', onSelect: () => setPasswordFor(person) })
    if (canChangeRole(user.role, person.role) && person.id !== user.id) items.push({ label: person.role === 'admin' ? 'Temsilciliği kaldır' : 'Temsilci yap', onSelect: () => toggleRole.mutate(person.id) })
    if (manageable) items.push({ label: person.isActive ? 'Pasife al' : 'Aktif et', onSelect: () => toggleActive.mutate({ id: person.id, isActive: !person.isActive }) })
    items.push({ label: 'Daimi görevler', onSelect: () => setDutiesFor(person) })
    if (person.role === 'user') items.push('separator', { label: 'Kaldır', onSelect: () => { removePerson.reset(); setRemoving(person) } })
    return items
  }

  // Up and down walk the list like Onaylar's (ADR-0024 madde 9); beside the record each step is a selection.
  const moveSelection = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
    const links = [...event.currentTarget.querySelectorAll<HTMLAnchorElement>('a[data-record-focus^="personnel:"]')]
    const at = links.indexOf(document.activeElement as HTMLAnchorElement)
    const next = at < 0 ? undefined : links[at + (event.key === 'ArrowDown' ? 1 : -1)]
    if (!next) return
    event.preventDefault()
    next.focus()
    if (split) next.click()
  }

  const row = (person: PersonDto, menu: boolean) => {
    const { href, ...linkProps } = profileLink(person)
    return (
      <Row
        key={person.id}
        title={person.name}
        href={href}
        linkProps={linkProps}
        replace={!!split}
        scroll={split ? false : undefined}
        current={person.id === shownId}
        meta={meta(person)}
        wrapMeta={!split}
        aside={menu ? (
          <Menu
            trigger={(
              <Button type="button" variant="ghost" size="icon" aria-label={`${person.name} için işlemler`} className="size-11 text-ink-muted lg:not-any-pointer-coarse:size-9">
                <MoreHorizontal aria-hidden="true" className="size-4" />
              </Button>
            )}
            items={actionsFor(person)}
          />
        ) : undefined}
      />
    )
  }
  const group = (label: string, rows: PersonDto[], menu: boolean, empty?: string) => {
    const shown = rows.filter(found)
    if (!shown.length && !empty) return null
    return (
      <section aria-label={label} className="min-w-0">
        <SectionLabel>{label}</SectionLabel>
        {shown.length ? <ul>{shown.map((person) => row(person, menu))}</ul> : <EmptyLine text={query.trim() ? 'Aramaya uyan kişi yok.' : empty!} />}
      </section>
    )
  }

  const lists = people.isPending ? (
    <ListSkeleton rows={6} />
  ) : people.isError ? (
    <ErrorBlock message="Personel alınamadı. Bağlantınızı kontrol edip yeniden deneyin." onRetry={() => people.refetch()} />
  ) : (
    <div ref={list} onKeyDown={moveSelection} className="flex flex-col gap-8 lg:gap-10">
      <div className="relative min-w-0">
        <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-muted" />
        <input
          type="search"
          aria-label="Kişilerde ara"
          enterKeyHint="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Ada göre ara"
          className={`${fieldControl} pl-9`}
        />
      </div>
      {rowError && <FormError>{rowError.message}</FormError>}
      {group('Araştırma görevlileri ve temsilciler', active, true, 'Personel kaydı yok. Yeni araştırma görevlisi ekleyerek başlayın.')}
      {group('Bölüm yönetimi', managers, false)}
      {group('Pasif kişiler', passive, true)}
    </div>
  )

  const dialogs = (
    <>
      <AddPersonDialog open={adding} onOpenChange={setAdding} department={department} onAdded={() => refresh('peopleChanged')} />
      <PasswordDialog person={passwordFor} onClose={() => setPasswordFor(null)} />
      <DutiesDialog person={dutiesFor ? (people.data?.find((p) => p.id === dutiesFor.id) ?? dutiesFor) : null} onClose={() => setDutiesFor(null)} onChanged={() => refresh('roleOrDutyChanged')} />
      <DecisionDialog
        open={Boolean(removing)}
        onOpenChange={(next) => { if (!next) setRemoving(null) }}
        title={`${removing?.name ?? ''} sistemden kaldırılsın mı?`}
        description="Kişinin görevleri, daimi görevleri, programı, duyuru yorumları ve bildirimleri kalıcı olarak silinir; geri alınamaz. Ayrılan biri için pasife almak çoğu zaman yeterlidir."
        returnFocus={() => list.current}
        actions={{ danger: true, primary: { label: 'Kaldır', pending: removePerson.isPending, onClick: () => (removing ? removePerson.mutateAsync(removing.id).catch(() => undefined) : undefined) } }}
      >
        {removePerson.isError ? <FormError>{removePerson.error.message}</FormError> : null}
      </DecisionDialog>
    </>
  )

  // As its own page (narrow, touch) the record is the whole screen; the list waits underneath in history.
  if (split === false && selectedId) return <>{children}{dialogs}</>
  if (split === null && selectedId) return <RecordSkeleton />

  const record = selectedId ? children : active[0] ? <PersonnelRecordPage id={active[0].id} /> : people.isPending ? <RecordSkeleton /> : <EmptyLine text="Personel kaydı yok." />
  return (
    <div className="w-full min-w-0">
      <PageHeader title="Personel" actions={<Button type="button" onClick={() => setAdding(true)}>Yeni araştırma görevlisi</Button>} />
      {split ? (
        <QueueLayout list={lists} record={<PersonnelPane.Provider value>{record}</PersonnelPane.Provider>} recordLabel="Seçili kişi" listLabel="Kişiler" />
      ) : lists}
      {dialogs}
    </div>
  )
}

function AddPersonDialog({ open, onOpenChange, department, onAdded }: { open: boolean; onOpenChange: (open: boolean) => void; department: string; onAdded: () => Promise<unknown> }) {
  const form = useRef<HTMLFormElement>(null)
  const [errors, setErrors] = useState<{ name?: string; email?: string; form?: string }>({})
  const add = useMutation({
    mutationFn: (body: Record<string, unknown>) => apiFetch<Message>('/api/add-assistant', { method: 'POST', json: { ...body, department } }),
    onSuccess: async (data) => { notify(data.message); setErrors({}); onOpenChange(false); await onAdded() },
    onError: (error) => setErrors({ form: error.message }),
  })
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const name = String(data.get('name') || '').trim()
    const email = String(data.get('email') || '').trim()
    const found: typeof errors = {}
    if (!name) found.name = 'Ad soyad yazın.'
    if (!/^\S+@\S+\.\S+$/.test(email)) found.email = 'Geçerli bir e-posta yazın.'
    setErrors(found)
    if (found.name || found.email) {
      event.currentTarget.querySelector<HTMLElement>(found.name ? '#person-name' : '#person-email')?.focus()
      return
    }
    add.mutate({ name, email, password: String(data.get('password') || '') || undefined })
  }
  return (
    <DecisionDialog
      open={open}
      onOpenChange={(next) => { if (!next) setErrors({}); onOpenChange(next) }}
      title="Yeni araştırma görevlisi"
      description={`Kişi ${department === 'DUIM' ? 'DUİM' : 'GMİM'} bölümüne eklenir. Parola boş kalırsa sistem geçici parola üretir.`}
      actions={{ primary: { label: 'Kişiyi ekle', onClick: () => form.current?.requestSubmit(), pending: add.isPending } }}
    >
      <form ref={form} className="flex min-w-0 flex-col gap-4" onSubmit={submit} noValidate>
        <Field id="person-name" label="Ad soyad" error={errors.name}>
          {(control) => <input {...control} name="name" required autoComplete="off" autoCapitalize="words" className={fieldControl} />}
        </Field>
        <Field id="person-email" label="E-posta" error={errors.email}>
          {(control) => <input {...control} name="email" type="email" autoComplete="off" required className={fieldControl} />}
        </Field>
        <Field id="person-password" label="Geçici parola (isteğe bağlı)">
          {(control) => <input {...control} name="password" type="password" autoComplete="new-password" minLength={4} className={fieldControl} />}
        </Field>
        {errors.form && <FormError>{errors.form}</FormError>}
      </form>
    </DecisionDialog>
  )
}

function PasswordDialog({ person, onClose }: { person: PersonDto | null; onClose: () => void }) {
  const form = useRef<HTMLFormElement>(null)
  const [error, setError] = useState('')
  const reset = useMutation({
    mutationFn: ({ id, password }: { id: string; password: string }) => apiFetch<Message>('/api/reset-password', { method: 'PUT', json: { assistantId: id, newPassword: password } }),
    onSuccess: (data) => { notify(data.message); setError(''); onClose() },
    onError: (failure) => setError(failure.message),
  })
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const password = String(new FormData(event.currentTarget).get('password') || '')
    if (password.length < 4) {
      setError('Parola en az dört karakter olmalı.')
      event.currentTarget.querySelector<HTMLElement>('#reset-person-password')?.focus()
      return
    }
    if (person) reset.mutate({ id: person.id, password })
  }
  return (
    <DecisionDialog
      open={Boolean(person)}
      onOpenChange={(next) => { if (!next) { setError(''); onClose() } }}
      title="Parolayı sıfırla"
      description={`${person?.name ?? ''} için en az dört karakterli geçici parola belirleyin.`}
      actions={{ primary: { label: 'Parolayı sıfırla', onClick: () => form.current?.requestSubmit(), pending: reset.isPending } }}
    >
      <form ref={form} onSubmit={submit} noValidate>
        <Field id="reset-person-password" label="Yeni parola" error={error || undefined}>
          {(control) => <input {...control} name="password" type="password" autoComplete="new-password" minLength={4} required className={fieldControl} />}
        </Field>
      </form>
    </DecisionDialog>
  )
}

// A person's permanent duties: the list with a remove button each, and a field to add one.
function DutiesDialog({ person, onClose, onChanged }: { person: PersonDto | null; onClose: () => void; onChanged: () => Promise<unknown> }) {
  const form = useRef<HTMLFormElement>(null)
  const [error, setError] = useState('')
  const change = useMutation({
    mutationFn: (body: Record<string, unknown>) => apiFetch<Message>('/api/pending-duty', { method: 'POST', json: { ...body, isDirectAdmin: true } }),
    onSuccess: async (data) => { notify(data.message); setError(''); form.current?.reset(); await onChanged() },
    onError: (failure) => setError(failure.message),
  })
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const dutyName = String(new FormData(event.currentTarget).get('dutyName') || '').trim()
    if (!dutyName) {
      setError('Görev adı yazın.')
      return
    }
    if (person) change.mutate({ assistantId: person.id, changeType: 'add', dutyName })
  }
  return (
    <DecisionDialog
      open={Boolean(person)}
      onOpenChange={(next) => { if (!next) { setError(''); onClose() } }}
      title="Daimi görevler"
      description={person?.name}
      actions={{ cancelLabel: 'Kapat', primary: { label: 'Görevi ekle', onClick: () => form.current?.requestSubmit(), pending: change.isPending && change.variables?.changeType === 'add' } }}
    >
      {person?.permanentDuties.length ? (
        <ul>
          {person.permanentDuties.map((duty) => (
            <li key={duty.id} className="flex min-w-0 items-center justify-between gap-2 border-b border-hairline py-1 last:border-transparent">
              <span className="min-w-0 text-body text-ink wrap-anywhere">{duty.name}</span>
              <Button type="button" variant="ghost" size="icon" aria-label={`${duty.name} görevini sil`} className="size-11 shrink-0 text-ink-muted lg:not-any-pointer-coarse:size-9" disabled={change.isPending} onClick={() => change.mutate({ assistantId: person.id, changeType: 'delete', dutyName: duty.name, dutyId: duty.id })}>
                <X aria-hidden="true" className="size-4" />
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyLine text="Daimi görev yok." />
      )}
      <form ref={form} onSubmit={submit} noValidate>
        <Field id="duty-name" label="Yeni görev adı" error={error || undefined}>
          {(control) => <input {...control} name="dutyName" required className={fieldControl} />}
        </Field>
      </form>
    </DecisionDialog>
  )
}
