'use client'

import { PageHeader } from '@/components/design-system/page-header'
import { Button } from '@/components/ui/button'

// What an error boundary shows: plain Turkish, one action, never the error text (it can hold code paths).
export function RouteError({ reset }: { reset: () => void }) {
  return (
    <div role="alert" className="max-w-md">
      <PageHeader title="Bu sayfa açılamadı" meta="Bağlantınızı kontrol edip yeniden deneyin." />
      <Button className="mt-6" onClick={reset}>Yeniden dene</Button>
    </div>
  )
}
