'use client'

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { MoreHorizontal, Search } from 'lucide-react'
import { DecisionDialog, EmptyLine, ErrorBlock, Field, fieldControl, FormError, ListSkeleton, Menu, PageHeader, QueueLayout, RecordSkeleton, Row, SectionLabel, notify } from '@/components/design-system'
import { Button } from '@/components/ui/button'
import { usePortalContext } from '@/components/app-shell/portal-context'
import { openRecordOf } from '@/components/entity/open-record-address'
import { useRecordLink, useRecordNavigationSession } from '@/components/entity/record-navigation-context'
import { useScreenOpening } from '@/components/entity/record-navigation'
import { ownScreenHref } from '@/components/entity/record-opening'
import { PersonnelPane } from '@/features/people/components/personnel-pane'
import { PersonnelRecordPage } from '@/features/people/components/personnel-record-page'
import { rowMenuFocus, usePersonActions } from '@/features/people/components/person-actions'
import { usePeople } from '@/features/people/queries/use-people'
import type { PersonDto } from '@/features/people/types'
import { apiFetch } from '@/lib/api-client'
import { roleLabel, type Role } from '@/lib/format'
import { invalidateFor } from '@/lib/query-invalidation'
import { linkDepartment, personnelRecordHref, personnelRecordId } from '@/lib/record-links'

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
  const router = useRouter()
  const navigation = useRecordNavigationSession()
  // The list and the record side by side, or each a page (ADR-0029 madde 2), from the navigation part.
  const opening = useScreenOpening()
  const split = opening === null ? null : opening === 'bolme'
  const selectedId = personnelRecordId(pathname) ?? null
  // A record opened over the person (a stack step) names the pane for what it holds.
  const opened = openRecordOf(useSearchParams().toString())
  const stepLabel = opened && { person: 'Kişi kaydı', task: 'Görev kaydı', exam: 'Sınav kaydı' }[opened.kind]
  const people = usePeople(department)
  const queryClient = useQueryClient()
  const [adding, setAdding] = useState(false)
  const [query, setQuery] = useState('')
  const list = useRef<HTMLDivElement>(null)
  const recordLink = useRecordLink()
  const actions = usePersonActions(department, people.data)
  const rowError = actions.error

  const found = (person: PersonDto) => !query.trim() || person.name.toLocaleLowerCase('tr').includes(query.trim().toLocaleLowerCase('tr'))
  const all = people.data ?? []
  const ranked = (person: PersonDto) => ['admin', 'user'].includes(person.role)
  const active = all.filter((person) => ranked(person) && person.isActive).sort(byName)
  const managers = all.filter((person) => !ranked(person)).sort(byName)
  const passive = all.filter((person) => ranked(person) && !person.isActive).sort(byName)
  const shownId = split ? selectedId ?? active[0]?.id ?? null : null
  const meta = (person: PersonDto) => [roleLabel(person.role as Role, department), person.email].filter(Boolean).join(', ')
  const open = (person: PersonDto) => personnelRecordHref(person.id, linkDepartment(user, department))
  // Beside the list a choice replaces the address (ADR-0024 madde 3); as its own page the record is a step.
  const profileLink = (person: PersonDto) => recordLink(open(person), `personnel:${person.id}`, { mode: split ? 'replace' : 'open' })

  // The open person removed (from the row or the record): the next one in the list as it was, else the first (bilet 07).
  const order = [...active, ...managers, ...passive].map((person) => person.id)
  const seenOrder = useRef<string[]>([])
  const orderKey = order.join()
  useEffect(() => {
    const before = seenOrder.current
    if (people.data) seenOrder.current = orderKey ? orderKey.split(',') : []
    if (!people.data || !selectedId || !before.includes(selectedId) || order.includes(selectedId)) return
    const next = before.slice(before.indexOf(selectedId) + 1).find((id) => order.includes(id)) ?? order[0]
    const to = next ? personnelRecordHref(next, linkDepartment(user, department)) : ownScreenHref('person', user.role, linkDepartment(user, department))
    if (!navigation?.open(to, 'replace')) router.replace(to, { scroll: false })
    // Only a new list asks the question; the order is read from it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderKey, people.data])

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
              <Button type="button" variant="ghost" size="icon" aria-label={`${person.name} için işlemler`} data-record-focus={rowMenuFocus(person.id)} className="size-11 text-ink-muted lg:not-any-pointer-coarse:size-9">
                <MoreHorizontal aria-hidden="true" className="size-4" />
              </Button>
            )}
            items={actions.actionsFor(person, split && person.id !== selectedId ? { href: open(person), label: person.name } : undefined)}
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
      <AddPersonDialog open={adding} onOpenChange={setAdding} department={department} onAdded={() => invalidateFor(queryClient, 'peopleChanged', department)} />
      {actions.dialogs}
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
        <QueueLayout list={lists} record={<PersonnelPane.Provider value>{record}</PersonnelPane.Provider>} recordLabel={stepLabel ?? 'Seçili kişi'} listLabel="Kişiler" />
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
