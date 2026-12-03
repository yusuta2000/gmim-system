'use client'

import { useRef, useState, type FormEvent } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { MoreHorizontal, X } from 'lucide-react'
import { DecisionDialog, EmptyLine, ErrorBlock, ListSkeleton, Menu, PageHeader, Row, SectionLabel, notify, type MenuItem } from '@/components/design-system'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { portalHref, usePortalContext } from '@/components/app-shell/portal-context'
import { peekHref } from '@/components/entity/peek-address'
import { canChangeRole, canManageAccount } from '@/lib/authorization/roles'
import { usePeople } from '@/features/people/queries/use-people'
import type { PersonDto } from '@/features/people/types'
import { apiFetch } from '@/lib/api-client'
import { istanbulDay, roleLabel, type Role } from '@/lib/format'
import { invalidateFor, type InvalidationEvent } from '@/lib/query-invalidation'

type Message = { message: string }
const label = 'text-meta font-medium text-ink'
const fieldError = 'text-meta text-status-rejected-ink'

// Personel (canvas M 15): one Row per person (the canvas's points column is left out: the management list stays
// without points, see people/route.test.ts; the Peek shows them), the person's record opens beside the list (Peek), every account action
// sits in the row's "⋯" menu with Kaldır last, behind a danger dialog. Contact details are here because the screen and
// its API are for managers only (ADR-0002).
export function PeopleScreen() {
  const { department, user } = usePortalContext()
  const people = usePeople(department)
  const queryClient = useQueryClient()
  const pathname = usePathname()
  const search = useSearchParams().toString()
  const [adding, setAdding] = useState(false)
  const [passwordFor, setPasswordFor] = useState<PersonDto | null>(null)
  const [removing, setRemoving] = useState<PersonDto | null>(null)
  const [dutiesFor, setDutiesFor] = useState<PersonDto | null>(null)
  const list = useRef<HTMLUListElement>(null)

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

  const managers = people.data?.filter((person) => ['dekan', 'baskan'].includes(person.role)) ?? []
  const assistants = people.data?.filter((person) => ['admin', 'user'].includes(person.role)) ?? []
  const meta = (person: PersonDto) => [person.isActive ? null : 'Pasif', roleLabel(person.role as Role, department), person.email].filter(Boolean).join(', ')
  const open = (person: PersonDto) => peekHref(pathname, search, { kind: 'person', id: person.id })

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

  return (
    <div className="w-full min-w-0 max-w-180">
      <PageHeader title="Personel" actions={<Button type="button" onClick={() => setAdding(true)}>Yeni araştırma görevlisi</Button>} />

      {people.isPending ? (
        <ListSkeleton rows={6} />
      ) : people.isError ? (
        <ErrorBlock message="Personel yüklenemedi. Bağlantınızı kontrol edip yeniden deneyin." onRetry={() => people.refetch()} />
      ) : (
        <div className="flex flex-col gap-8 lg:gap-10">
          {managers.length > 0 && (
            <section aria-label="Bölüm yönetimi" className="min-w-0">
              <SectionLabel>Bölüm yönetimi</SectionLabel>
              <ul>{managers.map((person) => <Row key={person.id} title={person.name} href={open(person)} scroll={false} meta={meta(person)} wrapMeta />)}</ul>
            </section>
          )}
          <section aria-label="Araştırma görevlileri ve temsilciler" className="min-w-0">
            <SectionLabel>Araştırma görevlileri ve temsilciler</SectionLabel>
            {rowError && <p role="alert" className={`mb-2 ${fieldError}`}>{rowError.message}</p>}
            {assistants.length === 0 ? (
              <EmptyLine text="Personel kaydı yok. Yeni araştırma görevlisi ekleyerek başlayın." />
            ) : (
              <ul ref={list} tabIndex={-1} className="outline-none">
                {assistants.map((person) => (
                  <Row
                    key={person.id}
                    title={person.name}
                    href={open(person)}
                    scroll={false}
                    meta={meta(person)}
                    wrapMeta
                    aside={(
                      <Menu
                          trigger={(
                            <Button type="button" variant="ghost" size="icon" aria-label={`${person.name} için işlemler`} className="size-11 text-ink-muted lg:not-any-pointer-coarse:size-9">
                              <MoreHorizontal aria-hidden="true" className="size-4" />
                            </Button>
                          )}
                          items={actionsFor(person)}
                        />
                    )}
                  />
                ))}
              </ul>
            )}
          </section>
        </div>
      )}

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
        {removePerson.isError ? <p role="alert" className={fieldError}>{removePerson.error.message}</p> : null}
      </DecisionDialog>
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
        <div className="flex flex-col gap-2">
          <label htmlFor="person-name" className={label}>Ad soyad</label>
          <Input id="person-name" name="name" required autoComplete="off" autoCapitalize="words" aria-invalid={errors.name ? true : undefined} aria-describedby={errors.name ? 'person-name-error' : undefined} />
          {errors.name && <p id="person-name-error" role="alert" className={fieldError}>{errors.name}</p>}
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="person-email" className={label}>E-posta</label>
          <Input id="person-email" name="email" type="email" autoComplete="off" required aria-invalid={errors.email ? true : undefined} aria-describedby={errors.email ? 'person-email-error' : undefined} />
          {errors.email && <p id="person-email-error" role="alert" className={fieldError}>{errors.email}</p>}
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="person-password" className={label}>Geçici parola (isteğe bağlı)</label>
          <Input id="person-password" name="password" type="password" autoComplete="new-password" minLength={4} />
        </div>
        {errors.form && <p role="alert" className={fieldError}>{errors.form}</p>}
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
      <form ref={form} className="flex flex-col gap-2" onSubmit={submit} noValidate>
        <label htmlFor="reset-person-password" className={label}>Yeni parola</label>
        <Input id="reset-person-password" name="password" type="password" autoComplete="new-password" minLength={4} required aria-invalid={error ? true : undefined} aria-describedby={error ? 'reset-person-password-error' : undefined} />
        {error && <p id="reset-person-password-error" role="alert" className={fieldError}>{error}</p>}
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
      <form ref={form} className="flex flex-col gap-2" onSubmit={submit} noValidate>
        <label htmlFor="duty-name" className={label}>Yeni görev adı</label>
        <Input id="duty-name" name="dutyName" required aria-invalid={error ? true : undefined} aria-describedby={error ? 'duty-name-error' : undefined} />
        {error && <p id="duty-name-error" role="alert" className={fieldError}>{error}</p>}
      </form>
    </DecisionDialog>
  )
}
