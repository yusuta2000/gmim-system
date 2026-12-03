'use client'

import { useRef, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Pencil } from 'lucide-react'
import { DecisionDialog, recordHeadButton } from '@/components/design-system'
import { usePortalContext } from '@/components/app-shell/portal-context'
import { ExamForm, post } from '@/features/calendar/components/exam-form'
import { isConflict, refreshExam } from '@/features/calendar/components/exam-refresh'
import type { ApplyBaremResult, CalendarExam, ExamBaremOffer } from '@/features/calendar/types'
import { ApiError } from '@/lib/api-client'

function baremQuestion(offer: ExamBaremOffer) {
  const from = [...new Set(offer.tasks.map((task) => `${task.fromCategoryName ?? 'Barem yok'} (${task.fromPoints} puan)`))].join(', ')
  const accepted = offer.tasks.filter((task) => task.status === 'approved').length
  const waiting = offer.tasks.length - accepted
  return `${from} → ${offer.toName} (${offer.toPoints} puan). Bekleyen ${waiting} ve kabul eden ${accepted} gözetmene uygulansın mı? Kabul edenlerin toplam puanı fark kadar değişir.`
}

// The pencil in the exam record's head (manager only): the edit form, and the question the server raises when the new date or time
// changes the suggested barem (spec 3.2). Nothing is applied unless the manager says "Uygula".
export function ExamEditAction({ exam }: { exam: CalendarExam }) {
  const portal = usePortalContext()
  const department = exam.department ?? portal.department
  const queryClient = useQueryClient()
  const opener = useRef<HTMLButtonElement>(null)
  const [editing, setEditing] = useState(false)
  const [offer, setOffer] = useState<{ barem: ExamBaremOffer; updatedAt: string; changed?: boolean } | null>(null)

  const apply = useMutation({
    mutationFn: (payload: { categoryId: string; expectedUpdatedAt: string; impactToken: string }) => post<ApplyBaremResult>(`/api/exams/${encodeURIComponent(exam.id)}/barem`, payload),
    onSuccess: async (data) => {
      setOffer(null)
      await refreshExam(queryClient, 'examChanged', department, portal.department, exam.id)
      if (data.skipped.length) toast.success(data.message, { description: `Uygulanmayan: ${data.skipped.map((item) => item.assistantName).join(', ')}` })
      else toast.success(data.message)
    },
    onError: async (error, approval) => {
      if (error instanceof ApiError && error.code === 'BAREM_OFFER_CHANGED' && error.data.barem) {
        setOffer({ barem: error.data.barem as ExamBaremOffer, updatedAt: approval.expectedUpdatedAt, changed: true })
        return
      }
      toast.error(error.message)
      if (!isConflict(error)) return
      setOffer(null)
      await refreshExam(queryClient, 'examChanged', department, portal.department, exam.id)
    },
  })

  return (
    <>
      <button ref={opener} type="button" aria-label="Sınavı düzenle" className={recordHeadButton} onClick={() => setEditing(true)}>
        <Pencil aria-hidden="true" className="size-4" strokeWidth={1.75} />
      </button>
      <ExamForm
        department={department}
        open={editing}
        onOpenChange={setEditing}
        exam={exam}
        onSaved={(result) => { if (result.barem && result.exam.updatedAt) setOffer({ barem: result.barem, updatedAt: result.exam.updatedAt }) }}
      />
      <DecisionDialog
        open={!!offer}
        onOpenChange={(open) => { if (!open) setOffer(null) }}
        title={offer?.changed ? 'Barem uygulamasının etkisi değişti' : 'Barem önerisi değişti'}
        // The edit form has closed by now; focus goes back to the pencil, not to the top of the page.
        returnFocus={() => opener.current}
        description={offer ? baremQuestion(offer.barem) : undefined}
        actions={{
          cancelLabel: 'Şimdilik değiştirme',
          primary: {
            label: 'Uygula',
            onClick: () => {
              if (!offer) return
              return apply.mutateAsync({
                categoryId: offer.barem.toId,
                expectedUpdatedAt: offer.updatedAt,
                impactToken: offer.barem.impactToken,
              }).catch(() => undefined)
            },
            pending: apply.isPending,
          },
        }}
      >
        {offer && (
          <ul className="space-y-2 text-meta">
            {offer.barem.tasks.map((task) => {
              const difference = offer.barem.toPoints - task.fromPoints
              return (
                <li key={task.taskId}>
                  <span className="font-medium">{task.assistantName}</span>
                  <span className="block text-ink-muted">
                    Görev puanı {task.fromPoints} → {offer.barem.toPoints}.
                    {task.status !== 'approved' ? ' Kabul bekliyor.' : difference === 0 ? ' Toplam puan değişmez.' : ` Toplam puan ${difference > 0 ? '+' : ''}${difference}.`}
                  </span>
                </li>
              )
            })}
          </ul>
        )}
      </DecisionDialog>
    </>
  )
}
