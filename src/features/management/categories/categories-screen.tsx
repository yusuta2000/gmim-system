'use client'

import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { DecisionDialog, EmptyLine, ErrorBlock, ListSkeleton, notify, PageHeader, Row } from '@/components/design-system'
import { usePortalContext } from '@/components/app-shell/portal-context'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { apiFetch } from '@/lib/api-client'
import { formatPoints } from '@/lib/format'
import { FRESH } from '@/lib/query-freshness'
import { invalidateFor } from '@/lib/query-invalidation'
import { categoryKeys } from '@/features/management/categories/category-keys'

type Category = { id: string; name: string; points: number; description: string | null; isActive: boolean }

// A tool screen with no canvas (spec D11): rows of at most 640 px, the one filled button opens the new-barem dialog.
export function CategoriesScreen() {
  const { department } = usePortalContext()
  const [creating, setCreating] = useState(false)
  const categories = useQuery({ queryKey: categoryKeys.all, queryFn: () => apiFetch<Category[]>('/api/categories'), staleTime: FRESH.long })

  return (
    <div className="max-w-[40rem]">
      <PageHeader
        title="Puan baremleri"
        meta="Baremler iki bölümde ortaktır."
        actions={<Button type="button" onClick={() => setCreating(true)}>Yeni barem</Button>}
      />
      {categories.isPending ? (
        <ListSkeleton />
      ) : categories.isError ? (
        <ErrorBlock message="Baremler yüklenemedi." onRetry={() => categories.refetch()} />
      ) : categories.data.length === 0 ? (
        <EmptyLine text="Henüz puan baremi yok." />
      ) : (
        <ul aria-label="Puan baremleri">
          {categories.data.map((category) => (
            <Row key={category.id} title={category.name} meta={category.description || undefined} value={formatPoints(category.points)} />
          ))}
        </ul>
      )}
      <NewCategory open={creating} onOpenChange={setCreating} department={department} />
    </div>
  )
}

function NewCategory({ open, onOpenChange, department }: { open: boolean; onOpenChange: (open: boolean) => void; department: string }) {
  const queryClient = useQueryClient()
  const [name, setName] = useState('')
  const [points, setPoints] = useState('')
  const [description, setDescription] = useState('')
  const create = useMutation({
    // An empty field is "no number" (the server refuses it with its message), never a silent 0.
    mutationFn: () => apiFetch('/api/categories', { method: 'POST', json: { name, points: points.trim() === '' ? null : Number(points), description } }),
    onSuccess: async () => {
      notify('Puan baremi eklendi.')
      setName('')
      setPoints('')
      setDescription('')
      onOpenChange(false)
      await invalidateFor(queryClient, 'categoryChanged', department)
    },
  })

  return (
    <DecisionDialog
      open={open}
      onOpenChange={(next) => { if (!next) create.reset(); onOpenChange(next) }}
      title="Yeni barem"
      description="Yeni görev kategorisi iki bölümde de kullanılabilir."
      actions={{ primary: { label: 'Barem ekle', pending: create.isPending, onClick: () => create.mutateAsync().catch(() => undefined) } }}
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="category-name" className="text-meta text-ink-muted">Kategori adı</Label>
          <Input id="category-name" enterKeyHint="next" value={name} onChange={(event) => setName(event.target.value)} maxLength={160} />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="category-points" className="text-meta text-ink-muted">Puan</Label>
          <Input id="category-points" type="number" inputMode="numeric" min={0} step={1} value={points} onChange={(event) => setPoints(event.target.value)} />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="category-description" className="text-meta text-ink-muted">Açıklama</Label>
          <Input id="category-description" value={description} onChange={(event) => setDescription(event.target.value)} maxLength={500} />
        </div>
        {create.isError && <p role="alert" className="text-meta text-ink">{create.error.message}</p>}
      </div>
    </DecisionDialog>
  )
}
