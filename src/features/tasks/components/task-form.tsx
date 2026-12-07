'use client'

import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { notify } from '@/components/design-system'
import { usePortalContext } from '@/components/app-shell/portal-context'
import { useTaskReferenceData } from '@/features/tasks/queries/use-task-reference-data'
import { formatPoints } from '@/lib/format'
import { invalidateFor } from '@/lib/query-invalidation'
import { apiFetch } from '@/lib/api-client'

// Istanbul's calendar day, so a task reported after midnight is not dated yesterday.
export const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(new Date())

export type TaskFormErrors = { assistantId?: string; description?: string; category?: string; points?: string; form?: string }
export type ManagerAssignMode = 'assign' | 'accepted'

// The barem choices that are not a barem: points typed by hand, or (reports only) left to the reviewer.
export const OWN_POINTS = '__own'
export const REVIEWER_POINTS = '__defer'

// Creating a task, whatever draws the form. Managers create for someone else as either directly accepted (Q3) or waiting
// for acceptance; picking themselves (or any Ar.Gör) reports work for approval, where points can be left to the reviewer.
// The points are one question (ADR-0021): with no barem chosen nothing is sent. `submit` validates, focuses the first
// field with an error (#task-description, #task-assistant, #task-category, #task-points) and posts; `onCreated` runs
// after the lists are refreshed and the notice is shown.
export function useTaskForm(onCreated: () => void, initialAssistantId: string | null = null) {
  const { user, department } = usePortalContext()
  const manager = user.role !== 'user'
  const queryClient = useQueryClient()
  const { assistants, categories } = useTaskReferenceData(department, manager)
  const [errors, setErrors] = useState<TaskFormErrors>({})
  const [assistantId, setAssistantIdState] = useState<string | null>(manager ? initialAssistantId : null)
  const [categoryId, setCategoryId] = useState('')
  const [assignMode, setAssignMode] = useState<ManagerAssignMode>('accepted')

  const forSelf = !manager || assistantId === user.id
  const kind: 'report' | ManagerAssignMode = forSelf ? 'report' : assignMode
  const deferPoints = forSelf && categoryId === REVIEWER_POINTS
  const ownPoints = categoryId === OWN_POINTS
  const selectedCategory = categories.data?.find((category) => category.id === categoryId)

  // Only a self-report can leave the points to the reviewer.
  const setAssistantId = (next: string | null) => {
    setAssistantIdState(next)
    if (manager && next !== user.id && categoryId === REVIEWER_POINTS) setCategoryId('')
  }

  const reset = (nextAssistantId: string | null = initialAssistantId) => {
    setErrors({})
    setAssistantIdState(manager ? nextAssistantId : null)
    setCategoryId('')
    setAssignMode('accepted')
  }
  const createTask = useMutation({
    mutationFn: (payload: Record<string, unknown>) => apiFetch<{ points?: number }>('/api/tasks', { method: 'POST', json: payload }),
    onSuccess: async (created, payload) => {
      await invalidateFor(queryClient, 'taskCreated', department)
      if (payload.kind === 'accepted') {
        const written = typeof created?.points === 'number' ? created.points : Number(payload.points ?? 0)
        notify(written > 0 ? `Kabul edildi, ${formatPoints(written)} eklendi.` : 'Kabul edildi.')
      } else if (payload.kind === 'assign') {
        notify('Görev atandı.')
      } else {
        notify('Kayıt onaya gönderildi.')
      }
      reset()
      onCreated()
    },
    onError: (error) => setErrors({ form: error instanceof Error ? error.message : 'Görev kaydedilemedi.' }),
  })

  function submit(form: HTMLFormElement) {
    const data = new FormData(form)
    const description = String(data.get('description') || '').trim()
    const targetId = manager ? (assistantId ?? String(data.get('assistantId') || '')) : user.id
    const found: TaskFormErrors = {}
    const typed = String(data.get('points') ?? '').trim()
    if (description.length < 3) found.description = 'Görev başlığı en az 3 harf olmalı.'
    if (manager && !targetId) found.assistantId = 'Bir kişi seçin.'
    if (ownPoints && typed === '') found.points = 'Puanı yazın.'
    else if (!ownPoints && !deferPoints && !selectedCategory) found.category = 'Barem seçin ya da barem dışı puanı yazın.'
    setErrors(found)
    const first = found.description ? '#task-description' : found.assistantId ? '#task-assistant' : found.category ? '#task-category' : found.points ? '#task-points' : null
    if (first) {
      // The first field with an error takes focus, so its message is read out (Modern Web Guidance: forms).
      form.querySelector<HTMLElement>(first)?.focus()
      return
    }
    createTask.mutate({
      description,
      date: data.get('date'),
      assistantId: targetId,
      categoryId: selectedCategory?.id || null,
      points: selectedCategory ? selectedCategory.points : ownPoints ? Number(typed) : 0,
      hoursWorked: String(data.get('hoursWorked') || '').trim() || null,
      notes: String(data.get('notes') || '').trim() || null,
      kind,
    })
  }

  return {
    manager, department, assistants, categories, errors,
    assistantId, setAssistantId, forSelf, kind, assignMode, setAssignMode,
    categoryId, setCategoryId, ownPoints, selectedCategory,
    submit, reset, pending: createTask.isPending,
  }
}
