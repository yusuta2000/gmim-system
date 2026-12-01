'use client'

import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { DecisionDialog, ErrorBlock, notify, PageHeader, RecordGrid, RecordSkeleton, SectionLabel } from '@/components/design-system'
import { usePortalContext } from '@/components/app-shell/portal-context'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { usePoints } from '@/features/points/queries/use-points'
import { apiFetch } from '@/lib/api-client'
import { invalidateFor } from '@/lib/query-invalidation'

type Action = 'archive' | 'reset'

// A tool screen with no canvas (spec D11): the impact on the record grid, the choice as two rows, and the decision itself
// (typed phrase and password) in a dialog whose one filled button is the dangerous one.
export function PeriodsScreen() {
  const { department } = usePortalContext()
  const points = usePoints(department)
  const queryClient = useQueryClient()
  const [action, setAction] = useState<Action>('archive')
  const [deciding, setDeciding] = useState(false)
  const [confirmation, setConfirmation] = useState('')
  const [currentPassword, setCurrentPassword] = useState('')
  const expected = `${department} ${action === 'reset' ? 'SIFIRLA' : 'TAŞI'}`
  const activePeople = points.data?.people.filter((person) => person.isActive) || []
  const totalPoints = activePeople.reduce((sum, person) => sum + person.totalPoints, 0)
  const actionName = action === 'reset' ? 'Puanları sıfırla' : 'Puanları taşı'

  const period = useMutation({
    mutationFn: () => apiFetch<{ message: string }>('/api/reset-period', { method: 'POST', json: { action, department, confirmation, currentPassword } }),
    onSuccess: async (data) => {
      notify(data.message)
      close(false)
      await invalidateFor(queryClient, 'periodReset', department)
    },
  })
  // Nothing typed here outlives the dialog: the phrase and above all the password are cleared on every close.
  function close(open: boolean) {
    setDeciding(open)
    if (!open) { setConfirmation(''); setCurrentPassword(''); period.reset() }
  }

  return (
    <div className="max-w-xl">
      <PageHeader title="Dönem yönetimi" meta="Dönem işlemleri parolanızla doğrulanır ve kimin yaptığı kayda geçer." />
      {points.isPending ? (
        <RecordSkeleton />
      ) : points.isError ? (
        <ErrorBlock message="Etki özeti hazırlanamadı." onRetry={() => points.refetch()} />
      ) : (
        <>
          <RecordGrid
            title="Etki özeti"
            fullTitle
            kind={`${department} bölümü`}
            keyRows={[]}
            rows={[
              { label: 'Aktif kişi', value: String(activePeople.length) },
              { label: 'Toplam puan', value: String(totalPoints) },
              { label: 'İşlem', value: actionName },
            ]}
          />
          <section className="mt-8 lg:mt-10">
            <SectionLabel>Yeni döneme geçiş</SectionLabel>
            <RadioGroup value={action} onValueChange={(value: Action) => { setAction(value); setConfirmation('') }} aria-label="Yapılacak işlem" className="gap-0">
              <Choice id="period-archive" value="archive" title="Puanları taşı" description="Mevcut puan değerlerini yeni döneme aktarır." />
              <Choice id="period-reset" value="reset" title="Puanları sıfırla" description={`${activePeople.length} aktif kişinin toplam ${totalPoints} puanı 0 yapılır.`} />
            </RadioGroup>
            <Button type="button" variant="secondary" className="mt-6" onClick={() => setDeciding(true)}>Yeni döneme geç</Button>
          </section>
          <DecisionDialog
            open={deciding}
            onOpenChange={close}
            title={action === 'reset' ? 'Puanlar sıfırlansın, yeni dönem açılsın mı?' : 'Puanlar taşınsın, yeni dönem açılsın mı?'}
            description="Bu işlem geri alınamaz."
            actions={{
              danger: true,
              primary: {
                label: actionName,
                pending: period.isPending,
                disabled: confirmation.trim().toLocaleUpperCase('tr-TR') !== expected || !currentPassword,
                onClick: () => period.mutateAsync().catch(() => undefined),
              },
            }}
          >
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="period-confirm" className="text-meta text-ink-muted">Onaylamak için {expected} yazın</Label>
                <Input id="period-confirm" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} autoComplete="off" autoCapitalize="characters" autoCorrect="off" spellCheck={false} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="period-password" className="text-meta text-ink-muted">Mevcut parolanız</Label>
                <Input id="period-password" type="password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} autoComplete="current-password" />
              </div>
              {period.isError && <p role="alert" className="text-meta text-ink">{period.error.message}</p>}
            </div>
          </DecisionDialog>
        </>
      )}
    </div>
  )
}

// One row of the choice. The real radio lies over the whole row (like a selectable Row), so the target is the row, never
// the 20 px circle; the circle drawn beside the text only shows the state.
function Choice({ id, value, title, description }: { id: string; value: Action; title: string; description: string }) {
  return (
    <div className="group/choice relative flex min-h-11 items-start gap-3 border-b border-hairline py-3.5 last:border-transparent lg:not-any-pointer-coarse:py-2.5">
      <RadioGroupItem value={value} id={id} className="absolute inset-0 z-10 size-full aspect-auto cursor-pointer rounded-control border-0 opacity-0 shadow-none" />
      <span
        aria-hidden="true"
        className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border border-control-border bg-surface group-has-[[data-state=checked]]/choice:border-dept group-has-[[data-state=checked]]/choice:bg-dept group-has-focus-visible/choice:outline-2 group-has-focus-visible/choice:outline-offset-2 group-has-focus-visible/choice:outline-dept lg:size-4"
      >
        <span className="hidden size-2 rounded-full bg-on-accent group-has-[[data-state=checked]]/choice:block lg:size-1.5" />
      </span>
      <Label htmlFor={id} className="flex min-w-0 flex-col items-start gap-1 font-normal">
        <span className="text-list-title text-ink">{title}</span>
        <span className="text-meta text-ink-muted">{description}</span>
      </Label>
    </div>
  )
}
