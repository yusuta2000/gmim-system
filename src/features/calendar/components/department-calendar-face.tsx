'use client'

import { EmptyLine } from '@/components/design-system'

// Bölüm yüzü yer tutucusu (E5-01): sonraki biletler kişi × gün ızgarasını ve gün panelini bu dosyada kurar.
export function DepartmentCalendarFace() {
  return (
    <div data-face="bolum">
      <EmptyLine text="Bu gün iş yok" />
    </div>
  )
}
