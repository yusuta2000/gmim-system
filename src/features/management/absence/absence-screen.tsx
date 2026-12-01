'use client'

import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ActionBar, DecisionDialog, notify, PageHeader, Row, SectionLabel } from '@/components/design-system'
import { usePortalContext } from '@/components/app-shell/portal-context'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { usePoints } from '@/features/points/queries/use-points'
import type { AbsenceRow } from '@/features/tasks/server/absence-compensation'
import { apiFetch } from '@/lib/api-client'
import { formatPoints } from '@/lib/format'
import { invalidateFor } from '@/lib/query-invalidation'

type Preview = {
  assistant: { id: string; name: string }
  start: string
  end: string
  rows: AbsenceRow[]
  minimum: { id: string; name: string; points: number } | null
  alreadyCompensated: boolean
}

function rowNote(row: AbsenceRow) {
  if (row.absentDuringRange) return 'Bu aralıkta kendisi de yurtdışındaydı'
  if (row.joinedDuringRange) return 'Aralık içinde sisteme eklendi'
  return null
}

// A tool screen with no canvas (spec D12): the form on one line of fields, then the people who are compared as selectable
// rows (the whole row is the target), then the one decision in an ActionBar and a confirmation dialog.
export function AbsenceScreen() {
  const { department } = usePortalContext()
  const points = usePoints(department)
  const queryClient = useQueryClient()
  const [assistantId, setAssistantId] = useState('')
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')
  const [confirming, setConfirming] = useState(false)
  const people = points.data?.people.filter((person) => person.isActive) || []

  const preview = useMutation({
    mutationFn: async (excludedIds?: string[]): Promise<Preview> => {
      const params = new URLSearchParams({ assistantId, start, end })
      if (excludedIds) params.set('excluded', excludedIds.join(','))
      return apiFetch<Preview>(`/api/absence-compensation?${params}`)
    },
  })
  const commit = useMutation({
    mutationFn: (data: Preview) => apiFetch<{ message: string }>('/api/absence-compensation', {
      method: 'POST',
      json: {
        assistantId: data.assistant.id,
        start: data.start,
        end: data.end,
        excludedIds: data.rows.filter((row) => row.excluded).map((row) => row.id),
        expectedPoints: data.minimum?.points,
      },
    }),
    onSuccess: async (data) => {
      setConfirming(false)
      preview.reset()
      notify(data.message)
      await invalidateFor(queryClient, 'absenceAdded', department)
    },
  })

  const data = preview.data
  const toggle = (row: AbsenceRow) => {
    if (!data || preview.isPending) return
    preview.mutate(data.rows.filter((item) => (item.id === row.id ? !item.excluded : item.excluded)).map((item) => item.id))
  }

  return (
    <div className="max-w-xl">
      <PageHeader
        title="Yurtdışı telafisi"
        meta="Dönen kişiye, yokken en az puan alanın o aralıktaki puanı eklenir."
      />

      <section aria-label="Dönen kişi ve tarihler" className="grid min-w-0 gap-4 sm:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-1.5 sm:col-span-2">
          <Label htmlFor="absence-person" className="text-meta text-ink-muted">Araştırma görevlisi</Label>
          <select id="absence-person" value={assistantId} onChange={(event) => { setAssistantId(event.target.value); preview.reset() }} className="h-11 w-full min-w-0 rounded-md border border-input bg-transparent px-3 text-base not-any-pointer-coarse:text-sm">
            <option value="">Kişi seçin</option>
            {people.map((person) => <option key={person.id} value={person.id}>{person.name}</option>)}
          </select>
        </div>
        <div className="flex min-w-0 flex-col gap-1.5">
          <Label htmlFor="absence-start" className="text-meta text-ink-muted">Gidiş tarihi</Label>
          <Input id="absence-start" type="date" value={start} onChange={(event) => { setStart(event.target.value); preview.reset() }} />
        </div>
        <div className="flex min-w-0 flex-col gap-1.5">
          <Label htmlFor="absence-end" className="text-meta text-ink-muted">Dönüş tarihi</Label>
          <Input id="absence-end" type="date" value={end} onChange={(event) => { setEnd(event.target.value); preview.reset() }} />
        </div>
        <p className="text-meta text-ink-muted sm:col-span-2">{department} bölümü. Tarih aralığı gidiş ve dönüş günlerini kapsar.</p>
        <Button type="button" variant="secondary" className="self-start" disabled={!assistantId || !start || !end || preview.isPending} aria-busy={preview.isPending || undefined} onClick={() => preview.mutate(undefined)}>
          {preview.isPending && !data ? 'Hesaplanıyor' : 'Hesapla'}
        </Button>
      </section>

      {preview.isError && <p role="alert" className="mt-6 text-body text-ink">Hesaplanamadı. {preview.error.message}</p>}

      {data && (
        <>
          <section className="mt-8 lg:mt-10">
            <SectionLabel>Aralıkta kazanılan puanlar</SectionLabel>
            <p className="mb-2 text-meta text-ink-muted">Onaylı görevler (gözetmenlik dahil) sayılır. İşaretsiz kişiler karşılaştırmaya girmez; gerekirse işareti değiştirin.</p>
            <ul aria-label="Karşılaştırılan kişiler">
              {data.rows.map((row) => (
                <Row
                  key={row.id}
                  title={row.name}
                  meta={[data.minimum?.id === row.id ? 'en düşük' : null, rowNote(row)].filter(Boolean).join(', ') || undefined}
                  value={formatPoints(row.points)}
                  selectable
                  selected={!row.excluded}
                  onSelectedChange={() => toggle(row)}
                />
              ))}
            </ul>
          </section>

          <div className="mt-8 lg:mt-10">
            {data.alreadyCompensated ? (
              <p role="alert" className="text-body text-ink">Zaten eklenmiş. {data.assistant.name} için bu aralıkla çakışan bir telafi puanı zaten var.</p>
            ) : data.minimum ? (
              <>
                <ActionBar
                  note={`${data.assistant.name} hesabına ${data.minimum.points} puan eklenecek (${data.minimum.name}).`}
                  primary={{ label: 'Telafi puanını ekle', disabled: commit.isPending || preview.isPending, onClick: () => setConfirming(true) }}
                />
                <DecisionDialog
                  open={confirming}
                  onOpenChange={(open) => { setConfirming(open); if (!open) commit.reset() }}
                  title={`${data.assistant.name} hesabına ${data.minimum.points} puan eklensin mi?`}
                  actions={{ primary: { label: 'Puanı ekle', pending: commit.isPending, onClick: () => commit.mutateAsync(data).catch(() => undefined) } }}
                >
                  {commit.isError ? <p role="alert" className="text-meta text-ink">{commit.error.message}</p> : null}
                </DecisionDialog>
              </>
            ) : (
              <p className="text-body text-ink-muted">Karşılaştırmaya dahil kimse yok; en az bir kişiyi işaretleyin.</p>
            )}
          </div>
        </>
      )}
    </div>
  )
}
