'use client'

import { Button } from '@/components/ui/button'

// What an error boundary shows: plain Turkish, one action, never the error text (it can hold code paths).
export function RouteError({ reset }: { reset: () => void }) {
  return (
    <div role="alert" className="max-w-md">
      <h1 className="text-page-title">Bu sayfa açılamadı</h1>
      <p className="mt-3 text-body text-ink-muted">Bağlantınızı kontrol edip yeniden deneyin.</p>
      <Button className="mt-6" onClick={reset}>Yeniden dene</Button>
    </div>
  )
}
