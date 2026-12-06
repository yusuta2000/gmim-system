'use client'

import { useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { DecisionDialog, FocusCard, FormError, notify, PointRow, SectionLabel } from '@/components/design-system'
import { RejectReasonField } from '@/features/tasks/components/task-record'
import { portalHref, usePortalContext } from '@/components/app-shell/portal-context'
import { openRecordOf } from '@/components/entity/peek-address'
import { useApprovalDraft, useRecordLinks, useRecordLinkTo, useScreenCommand } from '@/components/entity/record-navigation-context'
import { recordHref } from '@/lib/record-links'
import { RecentUpdates, sectionGap, useArrived } from '@/features/dashboard/components/inbox-parts'
import type { DashboardData, ManagerFocus } from '@/features/dashboard/types'
import { reviewTaskDecision, taskDecisionNotice } from '@/features/tasks/task-decision'
import { formatDay, formatPoints, formatTimeSlot } from '@/lib/format'
import { invalidateFor } from '@/lib/query-invalidation'

type Data = Extract<DashboardData, { kind: 'manager' }>
type Approval = Extract<ManagerFocus, { kind: 'approval' }>
type Exam = Extract<ManagerFocus, { kind: 'exam' }>

// A manager's inbox: the most urgent thing in the department (an exam short of a supervisor, else the oldest report
// awaiting approval), the latest finished updates, and who is next in line for a new job.
export function InboxManager({ data }: { data: Data }) {
  const focusKey = data.focus ? `${data.focus.kind}:${data.focus.id}` : 'none'
  const arrived = useArrived(focusKey)
  const { user, department } = usePortalContext()
  const recordLink = useRecordLinks()
  // A name is a step to the person's one record page (ADR-0028).
  const personLink = (id: string) => {
    const { href, ...linkProps } = recordLink(recordHref('person', id, user.role === 'dekan' ? department : undefined), `inbox-person:${id}`)
    return { href, linkProps }
  }

  return (
    <>
      <div key={focusKey} className={arrived ? 'ds-arrive' : undefined}>
        {data.focus?.kind === 'exam' ? (
          <ExamGap focus={data.focus} moreCount={data.moreCount} />
        ) : data.focus?.kind === 'approval' ? (
          <WaitingReport focus={data.focus} moreCount={data.moreCount} />
        ) : (
          <FocusCard emptyText="Bekleyen onay ya da gözetmen açığı yok." />
        )}
      </div>
      <RecentUpdates updates={data.recent} perspective="manager" />
      {data.ranking.length > 0 && (
        <section className={sectionGap}>
          <SectionLabel>Sıradaki görevliler</SectionLabel>
          <ul aria-label="Sıradaki görevliler">
            {data.ranking.map((person) => (
              <PointRow
                key={person.id}
                rank={person.rank}
                name={person.name}
                points={person.totalPoints}
                {...personLink(person.id)}
                self={person.id === user.id}
                embedded
              />
            ))}
          </ul>
          <p className="mt-2 text-meta">1 en düşük puandır; yeni görev ilk ona verilir.</p>
        </section>
      )}
    </>
  )
}

// While a Peek is open its record owns the screen's one primary button (brief §9.9 K3).
function usePeekOpen() {
  return openRecordOf(useSearchParams().toString()) !== null
}

function ExamGap({ focus, moreCount }: { focus: Exam; moreCount: number }) {
  const { user, department } = usePortalContext()
  const command = useScreenCommand()
  const { href, ...linkProps } = useRecordLinkTo()({ kind: 'exam', id: focus.id }, `inbox:exam:${focus.id}`)
  const { href: moreHref, ...moreLinkProps } = useRecordLinks()(portalHref('/calendar?domain=exams', user, department), 'inbox:more')
  const muted = usePeekOpen()
  const missing = focus.requiredSupervisors - focus.supervisorCount
  // Supervisors are added on the calendar today; D6 moves this into the exam record.
  const day = focus.date.slice(0, 10)

  return (
    <FocusCard
      label="Gözetmeni eksik sınav"
      title={`${focus.courseCode} ${focus.courseName} sınavında ${missing} gözetmen eksik`}
      href={href}
      linkProps={linkProps}
      meta={`Sınav, ${focus.supervisorCount} / ${focus.requiredSupervisors} gözetmen`}
      figure={formatDay(focus.date, 'weekday')}
      detail={[formatTimeSlot(focus.timeSlot), focus.place].filter(Boolean).join(', ')}
      primary={{ label: 'Gözetmen ekle', focusKey: 'inbox:command', onClick: () => command(portalHref(`/calendar?domain=exams&view=agenda&date=${day}`, user, department), 'inbox:command') }}
      moreCount={moreCount}
      moreHref={moreHref}
      moreLinkProps={moreLinkProps}
      moreLabel={`${moreCount} sınavda daha gözetmen eksik`}
      muted={muted}
    />
  )
}

function WaitingReport({ focus, moreCount }: { focus: Approval; moreCount: number }) {
  const { user, department } = usePortalContext()
  const command = useScreenCommand()
  const queryClient = useQueryClient()
  const muted = usePeekOpen()
  const { clearDraft } = useApprovalDraft()
  const { href, ...linkProps } = useRecordLinkTo()({ kind: 'task', id: focus.id }, `inbox:approval:${focus.id}`)
  const [rejecting, setRejecting] = useState(false)
  const [reason, setReason] = useState('')
  const approvalsHref = portalHref('/management/approvals', user, department)
  const { href: moreHref, ...moreLinkProps } = useRecordLinks()(approvalsHref, 'inbox:more')

  const review = useMutation({
    // A reject carries its reason (K25); the person reads it on their task.
    mutationFn: (action: 'approve' | 'reject') => reviewTaskDecision({ taskId: focus.id, action, ...(action === 'reject' ? { rejectionReason: reason.trim() } : {}) }),
    onSuccess: (result, action) => {
      notify(taskDecisionNotice(action, result, focus.id, 'Kayıt reddedildi.'))
      clearDraft(result.tasks.map(({ id }) => id))
      setRejecting(false)
      setReason('')
      return invalidateFor(queryClient, 'taskApproved', department)
    },
  })
  const send = (action: 'approve' | 'reject') => review.mutateAsync(action).catch(() => undefined)

  return (
    <>
      <FocusCard
        label="Onay bekleyen kayıt"
        title={focus.description}
        href={href}
        linkProps={linkProps}
        meta={focus.reviewerSetsPoints ? `${focus.assistant.name}, puanı siz belirleyin` : [focus.assistant.name, focus.category, formatPoints(focus.points)].filter(Boolean).join(', ')}
        figure={formatDay(focus.date, 'weekday')}
        secondary={focus.reviewerSetsPoints ? undefined : { label: 'Reddet', onClick: () => { review.reset(); setRejecting(true) }, disabled: review.isPending }}
        // A report without points is scored on Onaylar, where the points field is.
        primary={focus.reviewerSetsPoints
          ? { label: 'Puan ver', focusKey: 'inbox:command', onClick: () => command(approvalsHref, 'inbox:command') }
          : { label: 'Onayla', onClick: () => send('approve'), pending: review.isPending && review.variables === 'approve' }}
        moreCount={moreCount}
        moreHref={moreHref}
        moreLinkProps={moreLinkProps}
        moreLabel={`${moreCount} kayıt daha onay bekliyor`}
        muted={muted}
      />
      {review.isError && !rejecting && <FormError className="mt-3">{review.error.message}</FormError>}
      <DecisionDialog
        open={rejecting}
        onOpenChange={(open) => { setRejecting(open); if (!open) setReason('') }}
        title="Neden reddediyorsunuz?"
        description={`${focus.assistant.name} gerekçenizi bildirimde görür; puan eklenmez.`}
        actions={{ primary: { label: 'Reddet', onClick: () => send('reject'), pending: review.isPending && review.variables === 'reject', disabled: !reason.trim() } }}
      >
        <RejectReasonField id="approval-reject-reason" placeholder="Örneğin: barem dışı iş." value={reason} onChange={setReason} disabled={review.isPending} error={review.isError && rejecting ? review.error.message : undefined} />
      </DecisionDialog>
    </>
  )
}
