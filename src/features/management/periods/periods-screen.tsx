'use client'

import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { AlertTriangle, Archive, LoaderCircle, RotateCcw, ShieldCheck } from 'lucide-react'
import { toast } from 'sonner'
import { usePortalContext } from '@/components/app-shell/portal-context'
import { usePoints } from '@/features/points/queries/use-points'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Skeleton } from '@/components/ui/skeleton'
import { apiFetch } from '@/lib/api-client'
import { invalidateFor } from '@/lib/query-invalidation'

export function PeriodsScreen() {
  const { department } = usePortalContext()
  const points = usePoints(department)
  const queryClient = useQueryClient()
  const [action, setAction] = useState<'archive' | 'reset'>('archive')
  const [confirmation, setConfirmation] = useState('')
  const [currentPassword, setCurrentPassword] = useState('')
  const expected = `${department} ${action === 'reset' ? 'SIFIRLA' : 'TAŞI'}`
  const activePeople = points.data?.people.filter((person) => person.isActive) || []
  const totalPoints = activePeople.reduce((sum, person) => sum + person.totalPoints, 0)
  const periodMutation = useMutation({ mutationFn: () => apiFetch<{ message: string }>('/api/reset-period', { method: 'POST', json: { action, department, confirmation, currentPassword } }), onSuccess: async (data) => { await invalidateFor(queryClient, 'periodReset', department); setConfirmation(''); setCurrentPassword(''); toast.success(data.message) }, onError: (error) => toast.error(error.message) })
  return <div className="space-y-6"><header><h1 className="text-2xl font-semibold tracking-tight">Dönem yönetimi</h1><p className="mt-1 text-sm text-text-secondary">Yüksek riskli dönem işlemleri yeniden kimlik doğrulama ve audit kaydıyla tamamlanır.</p></header>{points.isLoading ? <Skeleton className="h-48 w-full" /> : points.isError ? <Alert variant="destructive"><AlertTriangle className="size-4" /><AlertTitle>Etki özeti hazırlanamadı</AlertTitle><AlertDescription>{points.error.message}</AlertDescription></Alert> : <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]"><Card><CardHeader><CardTitle className="text-lg">Etki özeti</CardTitle><CardDescription>{department} bölümü</CardDescription></CardHeader><CardContent><dl className="space-y-3"><div role="group" aria-label={`Aktif kişi: ${activePeople.length}`} className="flex justify-between gap-3"><dt className="text-sm text-text-secondary">Aktif kişi</dt><dd className="font-semibold tabular-nums">{activePeople.length}</dd></div><div role="group" aria-label={`Toplam puan: ${totalPoints}`} className="flex justify-between gap-3"><dt className="text-sm text-text-secondary">Toplam puan</dt><dd className="font-semibold tabular-nums">{totalPoints}</dd></div><div role="group" aria-label={`İşlem: ${action === 'reset' ? 'Puanları sıfırla' : 'Puanları taşı'}`} className="flex justify-between gap-3"><dt className="text-sm text-text-secondary">İşlem</dt><dd className="font-semibold">{action === 'reset' ? 'Puanları sıfırla' : 'Puanları taşı'}</dd></div></dl><Alert className="mt-5"><ShieldCheck className="size-4" /><AlertTitle>Audit zorunlu</AlertTitle><AlertDescription>İşlem yapan kullanıcı, bölüm, işlem türü ve etkilenen kayıt sayısı sunucuda günlüğe yazılır.</AlertDescription></Alert></CardContent></Card><Card><CardHeader><CardTitle className="text-lg">Yeni döneme geçiş</CardTitle><CardDescription>İşlem seçimini ve bölüm adını dikkatle doğrulayın.</CardDescription></CardHeader><CardContent className="space-y-5"><RadioGroup value={action} onValueChange={(value: 'archive' | 'reset') => { setAction(value); setConfirmation('') }}><div className="flex items-start gap-3 rounded-xl border border-border p-4"><RadioGroupItem value="archive" id="period-archive" /><Label htmlFor="period-archive" className="cursor-pointer"><span className="flex items-center gap-2 font-semibold"><Archive className="size-4" />Puanları taşı</span><span className="mt-1 block font-normal text-text-secondary">Mevcut puan değerlerini yeni döneme aktarır.</span></Label></div><div className="flex items-start gap-3 rounded-xl border border-destructive/40 p-4"><RadioGroupItem value="reset" id="period-reset" /><Label htmlFor="period-reset" className="cursor-pointer"><span className="flex items-center gap-2 font-semibold text-destructive"><RotateCcw className="size-4" />Puanları sıfırla</span><span className="mt-1 block font-normal text-text-secondary">{activePeople.length} aktif kişinin toplam {totalPoints} puanı 0 yapılır.</span></Label></div></RadioGroup><div className="space-y-2"><Label htmlFor="period-confirm">Onaylamak için <span className="font-mono font-semibold">{expected}</span> yazın</Label><Input id="period-confirm" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} autoComplete="off" /></div><div className="space-y-2"><Label htmlFor="period-password">Mevcut parolanız *</Label><Input id="period-password" type="password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} autoComplete="current-password" /></div><Button variant={action === 'reset' ? 'destructive' : 'default'} className="min-h-11 w-full gap-2" disabled={periodMutation.isPending || confirmation.trim().toLocaleUpperCase('tr-TR') !== expected || !currentPassword} onClick={() => periodMutation.mutate()}>{periodMutation.isPending && <LoaderCircle className="size-4 animate-spin" />}{action === 'reset' ? 'Puanları sıfırla ve yeni dönemi aç' : 'Puanları taşı ve yeni dönemi aç'}</Button></CardContent></Card></div>}</div>
}
