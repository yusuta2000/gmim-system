import Link from 'next/link'
import { Button } from '@/components/ui/button'

// Any address no page answers, inside or outside the portal. The portal layout does not wrap it, so it stands alone.
export default function NotFound() {
  return (
    <main className="min-h-dvh bg-canvas px-5 py-12 text-ink lg:px-8">
      <div className="mx-auto max-w-md">
        <h1 className="text-page-title">Bu sayfa bulunamadı</h1>
        <p className="mt-3 text-body text-ink-muted">Adres yanlış yazılmış ya da sayfa kaldırılmış olabilir.</p>
        <Button asChild className="mt-6">
          <Link href="/dashboard">Ana sayfaya dön</Link>
        </Button>
      </div>
    </main>
  )
}
