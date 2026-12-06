'use client'

import { useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { DecisionDialog, FocusCard, FormError, notify } from '@/components/design-system'
import { portalHref, usePortalContext } from '@/components/app-shell/portal-context'
import { openRecordOf } from '@/components/entity/peek-address'
import { RecentUpdates, useArrived } from '@/features/dashboard/components/inbox-parts'
import type { AssistantFocus, DashboardData } from '@/features/dashboard/types'
import { RejectReasonField } from '@/features/tasks/components/task-record'
import { answerTask, taskDecisionNotice, type TaskAnswer } from '@/features/tasks/task-decision'
import { formatDay, formatPoints, formatTimeSlot } from '@/lib/format'
import { invalidateFor } from '@/lib/query-invalidation'
import { useRecordLinks, useRecordLinkTo } from '@/components/entity/record-navigation-context'

type Data = Extract<DashboardData, { kind: 'assistant' }>

// The Ar.Gör's inbox: the job waiting for their answer with the nearest date, answered right here.
export function InboxUser({ data }: { data: Data }) {
  const arrived = useArrived(data.focus?.id ?? '')

  return (
    <>
      {/* Keyed by the job: a new job brings a fresh answer state and fades in. */}
      <div key={data.focus?.id ?? 'none'} className={arrived ? 'ds-arrive' : undefined}>
        {data.focus ? (
          <WaitingJob focus={data.focus} moreCount={data.moreCount} />
        ) : (
          <FocusCard />
        )}
      </div>
      <RecentUpdates updates={data.recent} perspective="self" />
    </>
  )
}

function WaitingJob({ focus, moreCount }: { focus: AssistantFocus; moreCount: number }) {
  const { user, department } = usePortalContext()
  const { href, ...linkProps } = useRecordLinkTo()({ kind: 'task', id: focus.id }, `inbox:${focus.id}`)
  // The other waiting jobs are on Görevler, which names the way back ("‹ Gelen kutusu").
  const { href: moreLink, ...moreLinkProps } = useRecordLinks()(portalHref('/tasks?status=assigned', user, department), 'inbox:more')
  const queryClient = useQueryClient()
  const [rejecting, setRejecting] = useState(false)
  const [reason, setReason] = useState('')
  // While a Peek is open its record (and its Triage bar) owns the screen's one primary button (brief §9.9 K3).
  const muted = openRecordOf(useSearchParams().toString()) !== null

  const answer = useMutation({
    mutationFn: (input: TaskAnswer) => answerTask({ taskId: focus.id, ...input }),
    onSuccess: (result, input) => {
      // Said only now, after the server wrote it (spec invariant 11); no "Geri al" (decision 11).
      notify(taskDecisionNotice(input.action, result, focus.id, 'Görev reddedildi.'))
      setRejecting(false)
      setReason('')
      // The buttons stay "Gönderiliyor" until the inbox has the next job, so the answered one never looks open again.
      return invalidateFor(queryClient, 'taskResponded', department)
    },
  })
  const send = (input: TaskAnswer) => answer.mutateAsync(input).catch(() => undefined)
  const accepting = answer.isPending && answer.variables?.action === 'accept'
  const refusing = answer.isPending && answer.variables?.action === 'reject'

  return (
    <>
      <FocusCard
        title={focus.description}
        href={href}
        linkProps={linkProps}
        meta={[focus.category, formatPoints(focus.points)].filter(Boolean).join(', ')}
        figure={formatDay(focus.date, 'weekday')}
        detail={[focus.timeSlot && formatTimeSlot(focus.timeSlot), focus.place].filter(Boolean).join(', ') || undefined}
        secondary={{ label: 'Reddet', onClick: () => { answer.reset(); setRejecting(true) }, disabled: answer.isPending }}
        primary={{ label: 'Kabul et', onClick: () => send({ action: 'accept' }), pending: accepting }}
        moreCount={moreCount}
        moreHref={moreLink}
        moreLinkProps={moreLinkProps}
        muted={muted}
      />
      {answer.isError && !rejecting && <FormError className="mt-3">{answer.error.message}</FormError>}
      <DecisionDialog
        open={rejecting}
        onOpenChange={(open) => { setRejecting(open); if (!open) setReason('') }}
        title="Neden reddediyorsunuz?"
        description="Gerekçeniz temsilciye gider, temsilci başka birini atar."
        actions={{ primary: { label: 'Reddet', onClick: () => send({ action: 'reject', rejectionReason: reason.trim() }), pending: refusing, disabled: !reason.trim() } }}
      >
        <RejectReasonField id="inbox-reject-reason" value={reason} onChange={setReason} disabled={refusing} error={answer.isError ? answer.error.message : undefined} />
      </DecisionDialog>
    </>
  )
}
