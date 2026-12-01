'use client'

import { useRef, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { DecisionDialog } from '@/components/design-system'
import { usePortalContext } from '@/components/app-shell/portal-context'
import { Button } from '@/components/ui/button'
import { ExamForm, post } from '@/features/calendar/components/exam-form'
import { isConflict, refreshExam } from '@/features/calendar/components/exam-refresh'
import type { ApplyBaremResult, CalendarExam, ExamBaremOffer } from '@/features/calendar/types'

function baremQuestion(offer: ExamBaremOffer) {
  const from = [...new Set(offer.tasks.map((task) => `${task.fromCategoryName ?? 'Barem yok'} (${task.fromPoints} puan)`))].join(', ')
  // A task still "assigned" has not been answered; any other status is an accepted one.
  const waiting = offer.tasks.filter((task) => task.status === 'assigned').length
  const accepted = offer.tasks.length - waiting
  return `${from} → ${offer.toName} (${offer.toPoints} puan). Bekleyen ${waiting} ve kabul eden ${accepted} gözetmene uygulansın mı? Kabul edenlerin toplam puanı fark kadar değişir.`
}

// "Düzenle" on the exam record (manager only): the edit form, and the question the server raises when the new date or time
// changes the suggested barem (spec 3.2). Nothing is applied unless the manager says "Uygula".
export function ExamEditAction({ exam }: { exam: CalendarExam }) {
  const portal = usePortalContext()
  const department = exam.department ?? portal.department
  const queryClient = useQueryClient()
  const opener = useRef<HTMLButtonElement>(null)
  const [editing, setEditing] = useState(false)
  const [offer, setOffer] = useState<{ barem: ExamBaremOffer; updatedAt: string } | null>(null)

  const apply = useMutation({
    mutationFn: (payload: { categoryId: string; expectedUpdatedAt: string }) => post<ApplyBaremResult>(`/api/exams/${encodeURIComponent(exam.id)}/barem`, payload),
    onSuccess: async (data) => {
      setOffer(null)
      await refreshExam(queryClient, 'examChanged', department, portal.department, exam.id)
      if (data.skipped.length) toast.success(data.message, { description: `Uygulanmayan: ${data.skipped.map((item) => item.assistantName).join(', ')}` })
      else toast.success(data.message)
    },
    onError: async (error) => {
      toast.error(error.message)
      if (!isConflict(error)) return
      setOffer(null)
      await refreshExam(queryClient, 'examChanged', department, portal.department, exam.id)
    },
  })

  return (
    <>
      <Button ref={opener} type="button" variant="secondary" className="self-start" onClick={() => setEditing(true)}>Düzenle</Button>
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
        title="Barem önerisi değişti"
        // The edit form has closed by now; focus goes back to "Düzenle", not to the top of the page.
        returnFocus={() => opener.current}
        description={offer ? baremQuestion(offer.barem) : undefined}
        actions={{
          cancelLabel: 'Şimdilik değiştirme',
          primary: { label: 'Uygula', onClick: () => (offer ? apply.mutateAsync({ categoryId: offer.barem.toId, expectedUpdatedAt: offer.updatedAt }).catch(() => undefined) : undefined), pending: apply.isPending },
        }}
      />
    </>
  )
}
