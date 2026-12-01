'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  ActionBar,
  EmptyLine,
  ErrorBlock,
  FocusCard,
  ListSkeleton,
  PageHeader,
  PersonRecord,
  PointRow,
  RecordGrid,
  RecordSkeleton,
  Row,
  SectionLabel,
} from '@/components/design-system'
import { formatDay, formatPoints } from '@/lib/format'

// Demo data from brief §4. One component per part; the breakpoint (1024px) is the canvas `cihaz`.
const approvals = [
  { id: 'a1', title: 'MÜDEK öz değerlendirme raporu tablo girişi', meta: `Can Öztürk, ${formatDay('2026-11-27T00:00:00Z', 'short')}`, points: 4 },
  { id: 'a2', title: 'Erasmus+ değişim programı başvurularının ön değerlendirmesi ve bölüm koordinatörlüğüne raporlanması', meta: `Selin Korkmaz, ${formatDay('2026-11-25T00:00:00Z', 'short')}`, points: 3 },
]

// Brief §4: rank 1 = lowest points = first in line for a new job; equal points keep the list order.
const standings = [
  { id: 'p1', name: 'Emre Aydın', points: 8 },
  { id: 'p2', name: 'Mehmet Kaplan', points: 10 },
  { id: 'p3', name: 'Can Öztürk', points: 10, self: true },
  { id: 'p4', name: 'Burak Demir', points: 10 },
  { id: 'p7', name: 'Zeynep Arslan', role: 'Temsilci', points: 13 },
  { id: 'p8', name: 'Muhammed Mustafa Abdurrahmanoğulları', points: 13 },
]
const ranks = [1, 2, 3, 4, 7, 8]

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
        <SectionLabel>Odak kartı</SectionLabel>
        <FocusCard
          title="GEM 312E Gemi Makineleri II final sınavı gözetmenliği, kağıt toplama ve tutanak hazırlığı"
          href="#gorev"
          meta={`Gözetmenlik, ${formatPoints(5)}`}
          figure="11 Aralık Cuma"
          detail="17:30 ile 19:30 arası, Tuzla Kampüsü B-204"
          secondary={{ label: 'Reddet', onClick: () => undefined }}
          primary={{ label: 'Kabul et', onClick: () => undefined }}
          moreHref="#gorevler"
          moreCount={1}
        />
        <div className="mt-6"><FocusCard /></div>
      </section>

      <section className="mt-8 lg:mt-10">
        <SectionLabel>Kayıt</SectionLabel>
        <div className="flex flex-col gap-6">
          <RecordGrid
            title="GEM 312E Gemi Makineleri II final sınavı gözetmenliği, kağıt toplama ve tutanak hazırlığı"
            titleId="kayit-baslik"
            status="assigned"
            perspective="self"
            kind="Gözetmenlik, mesai dışı"
            keyRows={[
              { label: 'Ne zaman', value: formatDay('2026-12-11T00:00:00Z', 'long'), detail: '17:30 ile 19:30 arası' },
              { label: 'Nerede', value: 'Tuzla Kampüsü, B-204' },
            ]}
            rows={[
              // The name becomes an EntityLink in C6; until then plain text.
              { label: 'Atayan', value: 'Zeynep Arslan' },
              { label: 'Puan', value: formatPoints(5) },
              { label: 'Sınav', value: 'GEM 312E Gemi Makineleri II, final' },
            ]}
          />
          <ActionBar
            note="Size atandı, yanıtınız bekleniyor"
            secondary={{ label: 'Reddet', onClick: () => undefined }}
            primary={{ label: 'Kabul et', onClick: () => undefined }}
          />
        </div>
      </section>

      <section className="mt-8 lg:mt-10">
        <SectionLabel>Seçim çubuğu</SectionLabel>
        <ActionBar floating note="2 kayıt seçildi" secondary={{ label: 'Seçimi kaldır', onClick: () => undefined }} primary={{ label: '2 kaydı onayla', onClick: () => undefined }} />
      </section>

      <section className="mt-8 lg:mt-10">
        <SectionLabel>Puan Tablosu</SectionLabel>
        <ul>
          <PointRow header />
          {standings.map((person, index) => (
            <PointRow key={person.id} rank={ranks[index]} name={person.name} role={person.role} points={person.points} href="#kisi" self={person.self} />
          ))}
        </ul>
      </section>

      <section className="mt-8 lg:mt-10">
        <SectionLabel>Kişi kaydı</SectionLabel>
        <PersonRecord
          name="Emre Aydın"
          points={8}
          rank={1}
          total={10}
          breakdown={[
            { label: 'Gözetmenlik (mesai içi)', count: 1, points: 3 },
            { label: 'Staj komisyonu', count: 1, points: 3 },
            { label: 'Tutanak', count: 1, points: 2 },
          ]}
          recentTasks={[
            { title: 'GMI 105 Teknik Resim sınavı gözetmenliği', href: '#gorev', meta: formatDay('2026-11-27T00:00:00Z', 'short'), value: formatPoints(3), status: 'approved', perspective: 'manager' },
            { title: 'Staj defteri ön kontrolü, birinci grup', href: '#gorev', meta: formatDay('2026-11-16T00:00:00Z', 'short'), value: formatPoints(3), status: 'approved', perspective: 'manager' },
            { title: 'Anabilim dalı toplantı tutanağı', href: '#gorev', meta: formatDay('2026-11-12T00:00:00Z', 'short'), value: formatPoints(2), status: 'approved', perspective: 'manager' },
          ]}
          upcomingSupervisions={[
            { title: 'GMI 211 Termodinamik I', href: '#sinav', meta: `${formatDay('2026-12-08T00:00:00Z', 'long')}, 09:30` },
            { title: 'MAT 103 Matematik I', href: '#sinav', meta: `${formatDay('2026-12-11T00:00:00Z', 'long')}, 09:30` },
          ]}
          contact={[{ label: 'E-posta', value: 'emre.aydin@ornek.test' }]}
        />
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
