'use client'

import { useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { DecisionDialog, FocusCard, notify } from '@/components/design-system'
import { Textarea } from '@/components/ui/textarea'
import { portalHref, usePortalContext } from '@/components/app-shell/portal-context'
import { parsePeek } from '@/components/entity/peek-address'
import { RecentUpdates, useArrived } from '@/features/dashboard/components/inbox-parts'
import type { AssistantFocus, DashboardData } from '@/features/dashboard/types'
import { apiFetch } from '@/lib/api-client'
import { formatDay, formatPoints, formatTimeSlot } from '@/lib/format'
import { invalidateFor } from '@/lib/query-invalidation'
import { recordHref } from '@/lib/record-links'

type Data = Extract<DashboardData, { kind: 'assistant' }>

// The Ar.Gör's inbox: the job waiting for their answer with the nearest date, answered right here.
export function InboxUser({ data }: { data: Data }) {
  const { user, department } = usePortalContext()
  const arrived = useArrived(data.focus?.id ?? '')

  return (
    <>
      {/* Keyed by the job: a new job brings a fresh answer state and fades in. */}
      <div key={data.focus?.id ?? 'none'} className={arrived ? 'ds-arrive' : undefined}>
        {data.focus ? (
          <WaitingJob focus={data.focus} moreCount={data.moreCount} moreHref={portalHref('/tasks?status=assigned', user, department)} />
        ) : (
          <FocusCard />
        )}
      </div>
      <RecentUpdates updates={data.recent} perspective="self" />
    </>
  )
}

function WaitingJob({ focus, moreCount, moreHref }: { focus: AssistantFocus; moreCount: number; moreHref: string }) {
  const { department } = usePortalContext()
  const queryClient = useQueryClient()
  const [rejecting, setRejecting] = useState(false)
  const [reason, setReason] = useState('')
  // While a Peek is open its record (and its Triage bar) owns the screen's one primary button (brief §9.9 K3).
  const muted = parsePeek(useSearchParams().get('peek')) !== null

  const answer = useMutation({
    mutationFn: (input: { action: 'accept' | 'reject'; rejectionReason?: string }) =>
      apiFetch('/api/respond-task', { method: 'PUT', json: { taskId: focus.id, ...input } }),
    onSuccess: (_data, input) => {
      // Said only now, after the server wrote it (spec invariant 11); no "Geri al" (decision 11).
      notify(input.action === 'accept' ? `Kabul edildi, ${formatPoints(focus.points)} eklendi.` : 'Görev reddedildi.')
      setRejecting(false)
      setReason('')
      // The buttons stay "Gönderiliyor" until the inbox has the next job, so the answered one never looks open again.
      return invalidateFor(queryClient, 'taskResponded', department)
    },
  })
  const send = (input: { action: 'accept' | 'reject'; rejectionReason?: string }) => answer.mutateAsync(input).catch(() => undefined)
  const accepting = answer.isPending && answer.variables?.action === 'accept'
  const refusing = answer.isPending && answer.variables?.action === 'reject'

  return (
    <>
      <FocusCard
        title={focus.description}
        href={recordHref('task', focus.id)}
        meta={[focus.category, formatPoints(focus.points)].filter(Boolean).join(', ')}
        figure={formatDay(focus.date, 'weekday')}
        detail={[focus.timeSlot && formatTimeSlot(focus.timeSlot), focus.place].filter(Boolean).join(', ') || undefined}
        secondary={{ label: 'Reddet', onClick: () => { answer.reset(); setRejecting(true) }, disabled: answer.isPending }}
        primary={{ label: 'Kabul et', onClick: () => send({ action: 'accept' }), pending: accepting }}
        moreCount={moreCount}
        moreHref={moreHref}
        muted={muted}
      />
      {answer.isError && !rejecting && <p role="alert" className="mt-3 text-meta text-status-rejected-ink">{answer.error.message}</p>}
      <DecisionDialog
        open={rejecting}
        onOpenChange={(open) => { setRejecting(open); if (!open) setReason('') }}
        title="Neden reddediyorsunuz?"
        description="Gerekçeniz temsilciye gider, temsilci başka birini atar."
        actions={{ primary: { label: 'Reddet', onClick: () => send({ action: 'reject', rejectionReason: reason.trim() }), pending: refusing, disabled: !reason.trim() } }}
      >
        <div className="flex flex-col gap-2">
          <label htmlFor="inbox-reject-reason" className="text-meta font-medium text-ink">Gerekçe</label>
          <Textarea
            id="inbox-reject-reason"
            rows={3}
            maxLength={500}
            value={reason}
            disabled={refusing}
            onChange={(event) => setReason(event.target.value)}
            placeholder="Örneğin: aynı saatte dersim var."
            aria-invalid={answer.isError || undefined}
            aria-describedby={answer.isError ? 'inbox-reject-error' : undefined}
          />
          {answer.isError && <p id="inbox-reject-error" role="alert" className="text-meta text-status-rejected-ink">{answer.error.message}</p>}
        </div>
      </DecisionDialog>
    </>
  )
}
