'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { EmptyLine, ErrorBlock, ListSkeleton, PageHeader, RecordSkeleton, Row, SectionLabel } from '@/components/design-system'
import { formatDay, formatPoints } from '@/lib/format'

// Demo data from brief §4. One component per part; the breakpoint (1024px) is the canvas `cihaz`.
const approvals = [
  { id: 'a1', title: 'MÜDEK öz değerlendirme raporu tablo girişi', meta: `Can Öztürk, ${formatDay('2026-11-27T00:00:00Z', 'short')}`, points: 4 },
  { id: 'a2', title: 'Erasmus+ değişim programı başvurularının ön değerlendirmesi ve bölüm koordinatörlüğüne raporlanması', meta: `Selin Korkmaz, ${formatDay('2026-11-25T00:00:00Z', 'short')}`, points: 3 },
]

export function PartsShowcase() {
  const [selected, setSelected] = useState<Record<string, boolean>>({ a1: true })

  return (
    <main className="mx-auto max-w-180 px-5 py-6 lg:px-8">
      <PageHeader title="Parçalar" actions={<Button type="button">Görev ekle</Button>} />

      <section>
        <SectionLabel>Son güncellemeler</SectionLabel>
        <ul>
          <Row
            title="GEM 312E Gemi Makineleri II final sınavı gözetmenliği, kağıt toplama ve tutanak hazırlığı"
            href="#gorev"
            meta="Gözetmenlik, mesai dışı"
            value={formatPoints(5)}
            status="assigned"
            perspective="self"
          />
          <Row title="Bölüm kurulu toplantı tutanağı" href="#gorev" meta={formatDay('2026-11-27T00:00:00Z', 'short')} value={formatPoints(2)} status="approved" perspective="self" />
          <Row
            title="Erasmus+ değişim programı başvurularının ön değerlendirmesi ve bölüm koordinatörlüğüne raporlanması"
            href="#gorev"
            meta={formatDay('2026-11-26T00:00:00Z', 'short')}
            value={formatPoints(3)}
            status="approved"
            perspective="self"
            origin="assignment"
          />
          <Row title="Laboratuvar dersi saat çizelgesi düzenleme" href="#gorev" meta={formatDay('2026-11-25T00:00:00Z', 'short')} value={formatPoints(2)} status="rejected" perspective="self" origin="assignment" />
          <Row title="MÜDEK öz değerlendirme raporu tablo girişi" href="#gorev" meta="Can Öztürk, 24 Kas" value={formatPoints(4)} status="pending" perspective="manager" />
        </ul>
      </section>

      <section className="mt-8 lg:mt-10">
        <SectionLabel>Onay bekleyen</SectionLabel>
        <ul>
          {approvals.map((task) => (
            <Row
              key={task.id}
              title={task.title}
              meta={task.meta}
              value={formatPoints(task.points)}
              selectable
              selected={!!selected[task.id]}
              onSelectedChange={(on) => setSelected((current) => ({ ...current, [task.id]: on }))}
            />
          ))}
        </ul>
      </section>

      <section className="mt-8 lg:mt-10">
        <SectionLabel>Yanıt bekleyen</SectionLabel>
        <EmptyLine text="Yanıt bekleyen işiniz yok." />
      </section>

      <section className="mt-8 lg:mt-10">
        <SectionLabel>Hata</SectionLabel>
        <ErrorBlock message="Görevler yüklenemedi. Bağlantınızı kontrol edip yeniden deneyin." onRetry={() => undefined} />
      </section>

      <section className="mt-8 lg:mt-10">
        <SectionLabel>Yükleniyor</SectionLabel>
        <ListSkeleton />
        <div className="mt-8"><RecordSkeleton /></div>
      </section>
    </main>
  )
}
