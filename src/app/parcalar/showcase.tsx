'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import {
  ActionBar,
  DecisionDialog,
  EmptyLine,
  ErrorBlock,
  FocusCard,
  HoverPreview,
  ListSkeleton,
  Menu,
  MonthGrid,
  type MonthGridEvent,
  type MonthGridView,
  notify,
  PageHeader,
  PersonRecord,
  PointRow,
  RecordContainer,
  RecordGrid,
  RecordSkeleton,
  Row,
  SectionLabel,
  useDesktopPointer,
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

// Canvas M 02 and M 17: two tasks waiting for approval, opened in the Peek; the person's name carries the preview card.
const peekTasks = [
  { id: 't1', title: 'MÜDEK öz değerlendirme raporu tablo girişi', person: 'Can Öztürk', kind: 'Akreditasyon', due: '2026-11-27T00:00:00Z', place: 'Çevrim içi', points: 4, description: 'Ölçme ve değerlendirme tabloları son iki yılın verileriyle dolduruldu.' },
  { id: 't2', title: 'Staj defteri ön kontrolü, üçüncü grup', person: 'Ayşe Yıldırım', kind: 'Staj komisyonu', due: '2026-11-30T00:00:00Z', place: 'Ayazağa, Gemi İnşaatı binası', points: 3, description: 'Üçüncü grubun 14 defteri imza ve tarih yönünden kontrol edildi.' },
]

// Canvas AyIzgara demo: today 1 December 2026; the own exam is GEM 312E, two exams still need a supervisor, and 18
// December has five exams (break-ui: a busy day).
const calendarEvents: MonthGridEvent[] = [
  { id: 'x1', date: '2026-11-27', time: '13:30', label: 'GMI 105', title: 'GMI 105 Teknik Resim', place: 'Tuzla Kampüsü A-101' },
  { id: 'x2', date: '2026-12-08', time: '09:30', label: 'GMI 211', title: 'GMI 211 Termodinamik I', place: 'Tuzla Kampüsü A-101', missing: 1 },
  { id: 'x3', date: '2026-12-11', time: '09:30', label: 'MAT 103', title: 'MAT 103 Matematik I', place: 'Tuzla Kampüsü A-201', missing: 1 },
  { id: 'x4', date: '2026-12-11', time: '17:30', endTime: '19:30', label: 'GEM 312E', title: 'GEM 312E Gemi Makineleri II', place: 'Tuzla Kampüsü B-204', tone: 'own' },
  { id: 'x5', date: '2026-12-15', time: '13:30', label: 'GEM 221', title: 'GEM 221 Mukavemet', place: 'Tuzla Kampüsü B-105' },
  { id: 'x6', date: '2026-12-18', time: '09:30', label: 'FIZ 101', title: 'FIZ 101 Fizik I', place: 'Tuzla Kampüsü A-201' },
  { id: 'x7', date: '2026-12-18', time: '10:00', label: 'KIM 101', title: 'KIM 101 Genel Kimya', place: 'Tuzla Kampüsü A-202' },
  { id: 'x8', date: '2026-12-18', time: '13:30', label: 'GMI 302', title: 'GMI 302 Isı Transferi', place: 'Tuzla Kampüsü B-105' },
  { id: 'x9', date: '2026-12-18', time: '15:00', label: 'GEM 401E', title: 'GEM 401E Gemi Dizaynı ve Uygulamaları Projesi', place: 'Tuzla Kampüsü B-204' },
  { id: 'x10', date: '2026-12-18', time: '17:30', label: 'ING 201', title: 'ING 201 İngilizce', place: 'Tuzla Kampüsü A-101' },
]

function CalendarDemo() {
  const [month, setMonth] = useState({ year: 2026, month: 12 })
  const [day, setDay] = useState<string | null>('2026-12-11')
  // `?gorunum=hafta|liste` opens that view on load for the screen script.
  const asked = useSearchParams().get('gorunum')
  const [view, setView] = useState<MonthGridView>(asked === 'hafta' ? 'week' : asked === 'liste' ? 'list' : 'month')
  return (
    <MonthGrid
      month={month}
      events={calendarEvents}
      selectedDay={day}
      today="2026-12-01"
      view={view}
      onSelectDay={setDay}
      onMonthChange={setMonth}
      onToday={() => { setMonth({ year: 2026, month: 12 }); setDay('2026-12-01') }}
      onViewChange={setView}
      eventHref={(event) => `#sinav-${event.id}`}
    />
  )
}

// The app shell's frame (sidebar column, top bar, #main-content) without its session, so the Peek takes its room from
// the content area the way it does on a real screen. `beside` sits next to <main>, as the shell's layers do.
function Frame({ children, beside }: { children: React.ReactNode; beside?: React.ReactNode }) {
  return (
    <div className="min-h-dvh lg:pl-60">
      <header className="sticky top-0 z-20 flex h-14 items-center border-b border-hairline bg-surface pl-5 lg:h-12 lg:pl-8">
        <span className="text-list-title font-semibold">GMİM</span>
      </header>
      <main id="main-content" tabIndex={-1} className="px-5 py-6 pb-24 lg:px-8 lg:pb-8">
        <div className="max-w-180">{children}</div>
      </main>
      {beside}
    </div>
  )
}

function PersonPreview({ name }: { name: string }) {
  return (
    <HoverPreview trigger={<a href="#kisi" className="text-ink underline-offset-3 hover:underline max-lg:-my-3 max-lg:inline-flex max-lg:min-h-11 max-lg:items-center">{name}</a>}>
      <p className="font-semibold">{name}</p>
      <p className="text-meta text-ink-muted">Araştırma görevlisi</p>
      <p className="mt-2">10 puan, sıra 3 / 10</p>
      <p className="mt-2 text-meta text-ink-muted">Sıradaki gözetmenlik GEM 312E, 11 Ara</p>
    </HoverPreview>
  )
}

function PeekRecord({ task }: { task: (typeof peekTasks)[number] }) {
  return (
    <RecordGrid
      title={task.title}
      fullTitle
      status="pending"
      perspective="manager"
      kind={task.kind}
      keyRows={[
        { label: 'Teslim', value: formatDay(task.due, 'long') },
        { label: 'Nerede', value: task.place },
      ]}
      rows={[
        { label: 'Kişi', value: <PersonPreview name={task.person} /> },
        { label: 'Puan', value: formatPoints(task.points) },
      ]}
      description={task.description}
    />
  )
}

function peekBar(task: (typeof peekTasks)[number]) {
  return (
    <ActionBar
      note={`Onaylanırsa ${formatPoints(task.points)} eklenir.`}
      secondary={{ label: 'Reddet', onClick: () => undefined }}
      primary={{ label: 'Onayla', onClick: () => undefined }}
    />
  )
}

export function PartsShowcase() {
  const [selected, setSelected] = useState<Record<string, boolean>>({ a1: true })
  // `?katman=ret|sil|bildirim` opens that layer on load, so the screen script can photograph it without clicking. The
  // dialog renders through a portal only after mount, so reading the address here cannot break hydration.
  const [dialog, setDialog] = useState<'reject' | 'delete' | null>(() => {
    const layer = typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get('katman')
    return layer === 'ret' ? 'reject' : layer === 'sil' ? 'delete' : null
  })
  // The reject demo shows the busy state a real request has (invariant 11): Gönderiliyor, nothing pressable, no dismiss.
  const [sending, setSending] = useState(false)
  const sendReject = () => {
    setSending(true)
    setTimeout(() => { setSending(false); setDialog(null); notify('Görev reddedildi, temsilciye bildirildi.') }, 1200)
  }
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('katman') === 'bildirim') notify('Kabul edildi, 5 puan eklendi.')
  }, [])
  // `?peek=<id>` is the open record, so back, forward and a copied address all land on the same Peek.
  const router = useRouter()
  const desktop = useDesktopPointer()
  const peekId = useSearchParams().get('peek')
  const peek = peekTasks.find((task) => task.id === peekId)
  // The closing panel keeps drawing the record it showed until its exit ends.
  const [shown, setShown] = useState(peek)
  if (peek && peek !== shown) setShown(peek)
  const closePeek = () => router.push('/parcalar', { scroll: false })
  // Opening a record from the list keeps the list where it is (C6 moves this into the peek host).
  const openPeek = (event: React.MouseEvent) => {
    const link = (event.target as Element).closest('a')
    if (!desktop || !link || event.metaKey || event.ctrlKey || event.shiftKey) return
    event.preventDefault()
    router.push(link.getAttribute('href')!, { scroll: false })
  }

  // Until the pointer is known (server render, hydration) neither the phone page nor the desktop list is drawn.
  if (peek && desktop === null) return <Frame><div data-part="record-placeholder" aria-busy="true" className="min-h-[50dvh]" /></Frame>
  if (peek && desktop === false) {
    return (
      <Frame>
        <RecordContainer mode="page" backHref="/parcalar" backLabel="Parçalar">
          <PeekRecord task={peek} />
          {peekBar(peek)}
        </RecordContainer>
      </Frame>
    )
  }

  const panel = desktop && shown && (
    <RecordContainer mode="panel" title={shown.title} open={!!peek} recordKey={shown.id} onClose={closePeek} footer={peekBar(shown)}>
      <PeekRecord task={shown} />
    </RecordContainer>
  )

  return (
    <Frame beside={panel}>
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
        <SectionLabel>Peek</SectionLabel>
        <ul onClick={openPeek}>
          {peekTasks.map((task) => (
            <Row key={task.id} title={task.title} href={`/parcalar?peek=${task.id}`} meta={`${task.person}, teslim ${formatDay(task.due, 'short')}`} value={formatPoints(task.points)} />
          ))}
        </ul>
      </section>

      <section className="mt-8 lg:mt-10">
        <SectionLabel>Katmanlar</SectionLabel>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="secondary" onClick={() => setDialog('reject')}>Reddet</Button>
          <Button type="button" variant="secondary" onClick={() => setDialog('delete')}>Görevi sil</Button>
          <Button type="button" variant="secondary" onClick={() => notify('Kabul edildi, 5 puan eklendi.')}>Bildirim göster</Button>
          <Menu
            trigger={<Button type="button" variant="secondary">Diğer işlemler</Button>}
            items={[
              { label: 'Kaydı aç', href: '#gorev' },
              { label: 'Bağlantıyı kopyala', onSelect: () => undefined },
              'separator',
              { label: 'Görevi sil', onSelect: () => setDialog('delete') },
            ]}
          />
        </div>
        <DecisionDialog
          open={dialog === 'reject'}
          onOpenChange={(open) => setDialog(open ? 'reject' : null)}
          title="Neden reddediyorsunuz?"
          description="Gerekçeniz temsilciye gider, temsilci başka birini atar."
          actions={{ primary: { label: 'Reddet', onClick: sendReject, pending: sending } }}
        >
          <label className="flex flex-col gap-2 text-meta font-medium">
            Gerekçe
            <Textarea rows={3} disabled={sending} placeholder="Örneğin: aynı saatte dersim var." className="disabled:cursor-not-allowed" />
          </label>
        </DecisionDialog>
        <DecisionDialog
          open={dialog === 'delete'}
          onOpenChange={(open) => setDialog(open ? 'delete' : null)}
          title="Bu görev kaydı silinsin mi?"
          description="Onaylanmış puan varsa geri alınır."
          actions={{ danger: true, primary: { label: 'Görevi sil', onClick: () => setDialog(null) } }}
        />
      </section>

      <section className="mt-8 lg:mt-10">
        <SectionLabel>Takvim</SectionLabel>
        <CalendarDemo />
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
    </Frame>
  )
}
