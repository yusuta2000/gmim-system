'use client'

import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { AlertCircle, Check, CheckCircle2, Clock3, LoaderCircle, RefreshCw, X } from 'lucide-react'
import { toast } from 'sonner'
import { usePortalContext } from '@/components/app-shell/portal-context'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { apiFetch } from '@/lib/api-client'
import { approvalKeys } from '@/features/approvals/queries/approval-keys'
import { invalidateFor } from '@/lib/query-invalidation'

type PendingTask = { id: string; description: string; date: string; points: number; hoursWorked: string | null; notes: string | null; assistant: { id: string; name: string }; category: { id: string; name: string } | null }
type DutyChange = { id: string; changeType: string; dutyName: string; assistant: { id: string; name: string } }

function read<T>(url: string, init?: RequestInit): Promise<T> { return apiFetch<T>(url, init) }

// A self-report with no points and no category was left for the reviewer to score.
function reviewerSetsPoints(task: PendingTask) { return task.points === 0 && !task.category }

export function ApprovalsScreen() {
  const { department } = usePortalContext()
  const queryClient = useQueryClient()
  const tasks = useQuery({ queryKey: approvalKeys.tasks(department), queryFn: () => read<PendingTask[]>(`/api/approve-task?department=${department}`) })
  const duties = useQuery({ queryKey: approvalKeys.duties(department), queryFn: () => read<DutyChange[]>(`/api/pending-duty?department=${department}`) })
  const [pointDrafts, setPointDrafts] = useState<Record<string, string>>({})
  const pointValue = (task: PendingTask) => pointDrafts[task.id] ?? (reviewerSetsPoints(task) ? '' : String(task.points))
  const taskMutation = useMutation({ mutationFn: ({ taskId, action, points }: { taskId: string; action: 'approve' | 'reject'; points?: number }) => read<{ message: string }>('/api/approve-task', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ taskId, action, points }) }), onSuccess: async (data) => { await invalidateFor(queryClient, 'taskApproved', department); toast.success(data.message) }, onError: (error) => toast.error(error.message) })
  const dutyMutation = useMutation({ mutationFn: ({ changeId, action }: { changeId: string; action: 'approve' | 'reject' }) => read<{ message: string }>('/api/pending-duty', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ changeId, action }) }), onSuccess: async (data) => { await invalidateFor(queryClient, 'roleOrDutyChanged', department); toast.success(data.message) }, onError: (error) => toast.error(error.message) })
  const loading = tasks.isLoading || duties.isLoading
  const fullError = tasks.isError && duties.isError
  return <div className="space-y-6"><header><h1 className="text-2xl font-semibold tracking-tight">Onaylar</h1><p className="mt-1 text-sm text-text-secondary">Bekleyen görev ve daimi görev değişikliklerini inceleyin.</p></header>{loading ? <div className="space-y-3"><Skeleton className="h-32" /><Skeleton className="h-32" /></div> : fullError ? <Alert variant="destructive"><AlertCircle className="size-4" /><AlertTitle>Onaylar yüklenemedi</AlertTitle><AlertDescription><Button variant="outline" className="mt-2 gap-2" onClick={() => { tasks.refetch(); duties.refetch() }}><RefreshCw className="size-4" />Yeniden dene</Button></AlertDescription></Alert> : <>{tasks.isError && <Alert><AlertCircle className="size-4" /><AlertTitle>Görev onayları alınamadı</AlertTitle></Alert>}<section><div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-semibold">Görevler</h2><Badge variant="secondary">{tasks.data?.length || 0} bekliyor</Badge></div>{tasks.data?.length ? <div className="space-y-3">{tasks.data.map((task) => { const busy = taskMutation.isPending && taskMutation.variables?.taskId === task.id; return <Card key={task.id}><CardHeader className="pb-3"><div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between"><div><CardTitle className="text-base">{task.description}</CardTitle><CardDescription>{task.assistant.name} · {new Date(task.date).toLocaleDateString('tr-TR')}</CardDescription></div>{reviewerSetsPoints(task) ? <Badge variant="outline">Puanı siz belirleyin</Badge> : <Badge>{task.points} puan</Badge>}</div></CardHeader><CardContent className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"><div className="text-sm text-text-secondary">{task.hoursWorked && <p>Saat: {task.hoursWorked}</p>}{task.category && <p>Kategori: {task.category.name}</p>}{task.notes && <p>Not: {task.notes}</p>}</div><div className="flex items-end gap-2"><div className="w-24 space-y-1"><Label htmlFor={`approve-points-${task.id}`} className="text-xs">Puan</Label><Input id={`approve-points-${task.id}`} type="number" min={0} max={1000} step={1} value={pointValue(task)} onChange={(event) => setPointDrafts((drafts) => ({ ...drafts, [task.id]: event.target.value }))} className="min-h-11" /></div><Button className="min-h-11 gap-1.5" disabled={busy || pointValue(task) === ''} onClick={() => taskMutation.mutate({ taskId: task.id, action: 'approve', points: Number(pointValue(task)) })}>{busy ? <LoaderCircle className="size-4 animate-spin" /> : <Check className="size-4" />}Onayla</Button><Button variant="outline" className="min-h-11 gap-1.5 text-destructive" disabled={busy} onClick={() => taskMutation.mutate({ taskId: task.id, action: 'reject' })}><X className="size-4" />Reddet</Button></div></CardContent></Card>})}</div> : <div className="rounded-xl border border-dashed border-border px-6 py-10 text-center"><CheckCircle2 className="mx-auto size-8 text-success" /><h3 className="mt-3 font-semibold">Bekleyen görev yok</h3></div>}</section>{duties.isError && <Alert><AlertCircle className="size-4" /><AlertTitle>Daimi görev onayları alınamadı</AlertTitle></Alert>}<section><div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-semibold">Daimi görev değişiklikleri</h2><Badge variant="secondary">{duties.data?.length || 0} bekliyor</Badge></div>{duties.data?.length ? <div className="space-y-3">{duties.data.map((change) => { const busy = dutyMutation.isPending && dutyMutation.variables?.changeId === change.id; return <Card key={change.id}><CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-medium">{change.dutyName}</p><p className="mt-1 text-sm text-text-secondary">{change.assistant.name} · {change.changeType === 'add' ? 'Ekleme' : change.changeType === 'delete' ? 'Silme' : 'Düzenleme'}</p></div><div className="flex gap-2"><Button className="min-h-11" disabled={busy} onClick={() => dutyMutation.mutate({ changeId: change.id, action: 'approve' })}>Onayla</Button><Button variant="outline" className="min-h-11 text-destructive" disabled={busy} onClick={() => dutyMutation.mutate({ changeId: change.id, action: 'reject' })}>Reddet</Button></div></CardContent></Card>})}</div> : <div className="rounded-xl border border-dashed border-border px-6 py-10 text-center"><Clock3 className="mx-auto size-8 text-text-secondary" /><h3 className="mt-3 font-semibold">Bekleyen değişiklik yok</h3></div>}</section></>}</div>
}
