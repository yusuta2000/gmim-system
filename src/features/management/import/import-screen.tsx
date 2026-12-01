'use client'

import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ActionBar, DecisionDialog, notify, PageHeader, Row, SectionLabel } from '@/components/design-system'
import { usePortalContext } from '@/components/app-shell/portal-context'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { apiFetch } from '@/lib/api-client'
import { invalidateFor } from '@/lib/query-invalidation'

type WorkbookPerson = { assistantId: string; name: string; sheet: string; newCount: number; newPoints: number; curCount: number; curPoints: number; curTotalPoints: number }
type WorkbookPreview = { fileHash: string; department: string; people: WorkbookPerson[]; totalTasks: number; totalPoints: number; unmatchedSheets: string[]; unmatchedPersonSheets: string[]; ambiguousSheets: string[]; orphansWithTasks: string[] }

async function sendWorkbook(file: File, department: string, mode: 'preview' | 'commit', previewHash?: string) {
  const form = new FormData()
  form.append('file', file); form.append('department', department); form.append('mode', mode)
  if (previewHash) form.append('previewHash', previewHash)
  return apiFetch<WorkbookPreview & { message?: string }>('/api/sync-workbook', { method: 'POST', body: form })
}

// A tool screen with no canvas (spec D12), one column in steps: pick the file, read the preview, then the decision.
export function ImportScreen() {
  const { department } = usePortalContext()
  const queryClient = useQueryClient()
  const [file, setFile] = useState<File | null>(null)
  // A new key empties the file field after a sync; a file input cannot be cleared from its value.
  const [fileKey, setFileKey] = useState(0)
  const [preview, setPreview] = useState<WorkbookPreview | null>(null)
  const [confirming, setConfirming] = useState(false)

  const previewMutation = useMutation({ mutationFn: () => sendWorkbook(file as File, department, 'preview') as Promise<WorkbookPreview>, onSuccess: setPreview })
  const commitMutation = useMutation({
    mutationFn: () => sendWorkbook(file as File, department, 'commit', preview?.fileHash),
    onSuccess: async (data) => {
      notify(data.message ?? 'Senkron tamamlandı.')
      setConfirming(false)
      setFile(null); setPreview(null); setFileKey((key) => key + 1)
      await invalidateFor(queryClient, 'importCommitted', department)
    },
  })
  const blocked = (preview?.orphansWithTasks.length ?? 0) > 0

  return (
    <div className="max-w-xl">
      <PageHeader title="Veri aktarımı" meta="Bölümün ana takip Excel dosyası önizlenir, onayınızla görevlere ve puanlara işlenir." />

      <section>
        <SectionLabel>Ana takip dosyası ile tam senkron</SectionLabel>
        <p className="text-body text-ink">
          15 sayfalık ana takip dosyasını seçin. Kişi sayfaları okunur ve önce yalnızca gösterilir; hiçbir şey değişmez.
        </p>
        <p className="mt-2 text-body text-ink">
          Onayladığınızda {department} bölümünün mevcut tüm görevlerini siler ve Excel&apos;dekilerle değiştirir. Arayüzden girilmiş ama Excel&apos;de olmayan görevler kaybolur.
        </p>
        <div className="mt-4 flex flex-col gap-1.5">
          <Label htmlFor="wb-file" className="text-meta text-ink-muted">Ana takip XLSX dosyası</Label>
          <Input key={fileKey} id="wb-file" type="file" accept=".xlsx" onChange={(event) => { setFile(event.target.files?.[0] || null); setPreview(null); previewMutation.reset() }} />
        </div>
        {previewMutation.isError && <p role="alert" className="mt-2 text-body text-ink">{previewMutation.error.message}</p>}
        <Button type="button" variant="secondary" className="mt-4" disabled={!file || previewMutation.isPending} aria-busy={previewMutation.isPending || undefined} onClick={() => previewMutation.mutate()}>
          {previewMutation.isPending ? 'Önizleniyor' : 'Önizle'}
        </Button>
      </section>

      {preview && (
        <>
          {blocked && (
            // One block in the focus card's tone: the sync cannot go on, and why.
            <section data-part="import-blocker" role="alert" aria-label="Senkron engellendi" className="mt-8 flex flex-col gap-1 rounded-panel bg-dept-soft p-4 lg:mt-10">
              <h2 className="text-focus-title text-ink">Senkron engellendi</h2>
              <p className="text-body text-ink wrap-anywhere">
                Şu kişilerin Excel sayfası eşleşmedi ama sistemde görevleri var; silinip geri yüklenemez: {preview.orphansWithTasks.join(', ')}. Excel sayfa adlarını kontrol edin.
              </p>
            </section>
          )}

          {(preview.unmatchedPersonSheets.length > 0 || preview.ambiguousSheets.length > 0) && (
            <section className="mt-8 lg:mt-10">
              <SectionLabel>Atlanacak sayfalar</SectionLabel>
              <ul aria-label="Atlanacak sayfalar">
                {preview.unmatchedPersonSheets.map((sheet) => <Row key={`u-${sheet}`} title={sheet} meta="Sistemde hesabı yok, atlanacak. Önce Personel ekranından ekleyin." />)}
                {preview.ambiguousSheets.map((sheet) => <Row key={`a-${sheet}`} title={sheet} meta="Birden fazla kişiye uyuyor, atlanacak." />)}
              </ul>
            </section>
          )}

          <section className="mt-8 lg:mt-10">
            <SectionLabel>Önizleme: kişi başına puan, şimdi ve sonra</SectionLabel>
            <ul aria-label="Önizleme">
              {preview.people.map((person) => (
                <Row
                  key={person.assistantId}
                  title={person.name}
                  meta={`Excel ${person.newCount} görev, şimdi ${person.curCount} görev`}
                  value={`${person.curTotalPoints} → ${person.newPoints}`}
                />
              ))}
            </ul>
          </section>

          <div className="mt-8 lg:mt-10">
            <ActionBar
              note={`${preview.totalTasks} görev, ${preview.totalPoints} puan${preview.unmatchedSheets.length ? `, ${preview.unmatchedSheets.length} sayfa atlanacak` : ''}`}
              primary={{ label: 'Senkronize et', disabled: blocked, onClick: () => setConfirming(true) }}
            />
          </div>

          <DecisionDialog
            open={confirming}
            onOpenChange={(open) => { setConfirming(open); if (!open) commitMutation.reset() }}
            title={`${department} görevleri Excel ile değiştirilsin mi?`}
            description="Bölümün mevcut tüm görevleri silinir ve Excel'dekilerle değiştirilir. Bu işlem geri alınamaz."
            actions={{ danger: true, primary: { label: 'Tüm görevleri değiştir', pending: commitMutation.isPending, onClick: () => commitMutation.mutateAsync().catch(() => undefined) } }}
          >
            {commitMutation.isError ? <p role="alert" className="text-meta text-ink">{commitMutation.error.message}</p> : null}
          </DecisionDialog>
        </>
      )}
    </div>
  )
}
