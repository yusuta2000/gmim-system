'use client'

import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { notify } from '@/components/design-system'
import { usePortalContext } from '@/components/app-shell/portal-context'
import { useTaskReferenceData } from '@/features/tasks/queries/use-task-reference-data'
import { invalidateFor } from '@/lib/query-invalidation'
import { apiFetch } from '@/lib/api-client'

// Istanbul's calendar day, so a task reported after midnight is not dated yesterday.
export const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(new Date())

export type TaskFormErrors = { assistantId?: string; description?: string; form?: string }

// Creating a task, whatever draws the form. Three ways in: a manager assigns work (points when the person accepts),
// anyone reports done work (points when approved), and a report can leave the points to the reviewer. The form's
// controls are named assistantId, description, date, hoursWorked, points and notes; category, kind and the reviewer
// choice live here. `submit` validates, focuses the first field with an error (#task-assistant, #task-description)
// and posts; `onCreated` runs after the lists are refreshed and the notice is shown.
export function useTaskForm(onCreated: () => void) {
  const { user, department } = usePortalContext()
  const manager = user.role !== 'user'
  const queryClient = useQueryClient()
  const { assistants, categories } = useTaskReferenceData(department, manager)
  const [errors, setErrors] = useState<TaskFormErrors>({})
  const [categoryId, setCategoryId] = useState('')
  const [kind, setKind] = useState<'assign' | 'report'>(manager ? 'assign' : 'report')
  const [reviewerSetsPoints, setReviewerSetsPoints] = useState(false)
  const deferPoints = kind === 'report' && reviewerSetsPoints
  const selectedCategory = deferPoints ? undefined : categories.data?.find((category) => category.id === categoryId)

  const reset = () => { setErrors({}); setCategoryId(''); setKind(manager ? 'assign' : 'report'); setReviewerSetsPoints(false) }
  const createTask = useMutation({
    mutationFn: (payload: Record<string, unknown>) => apiFetch('/api/tasks', { method: 'POST', json: payload }),
    onSuccess: async (_data, payload) => {
      await invalidateFor(queryClient, 'taskCreated', department)
      notify(payload.kind === 'assign' ? 'Görev atandı.' : 'Kayıt onaya gönderildi.')
      reset()
      onCreated()
    },
    onError: (error) => setErrors({ form: error instanceof Error ? error.message : 'Görev kaydedilemedi.' }),
  })

  function submit(form: HTMLFormElement) {
    const data = new FormData(form)
    const description = String(data.get('description') || '').trim()
    const assistantId = manager ? String(data.get('assistantId') || '') : user.id
    const found: TaskFormErrors = {}
    if (manager && !assistantId) found.assistantId = 'Bir kişi seçin.'
    if (description.length < 3) found.description = 'Görev açıklaması en az 3 karakter olmalı.'
    setErrors(found)
    if (found.assistantId || found.description) {
      // The first field with an error takes focus, so its message is read out (Modern Web Guidance: forms).
      form.querySelector<HTMLElement>(found.assistantId ? '#task-assistant' : '#task-description')?.focus()
      return
    }
    createTask.mutate({
      description,
      date: data.get('date'),
      assistantId,
      categoryId: selectedCategory?.id || null,
      points: deferPoints ? 0 : selectedCategory ? selectedCategory.points : Number(data.get('points') || 0),
      hoursWorked: String(data.get('hoursWorked') || '').trim() || null,
      notes: String(data.get('notes') || '').trim() || null,
      kind,
    })
  }

  return {
    manager, department, assistants, categories, errors,
    kind, setKind, categoryId, setCategoryId, reviewerSetsPoints, setReviewerSetsPoints, deferPoints, selectedCategory,
    submit, reset, pending: createTask.isPending,
  }
}
