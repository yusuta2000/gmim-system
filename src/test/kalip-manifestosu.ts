// Ekran manifestosu (E3.6 K3): adres → ekran tipi → kalıp → parça. The one place the pattern ids live; DESIGN.md's
// pattern catalogue (E3.6 bilet 11) carries the same ids and kalip-uygunlugu.test.ts checks the code and the catalogue against this file.
// Written from the rules, not from the code: kalıp kataloğu taslağı (docs/istisare/2026-12-06-tasarim-yonetisimi/
// kalip-katalogu-taslak.md), ADR-0029 madde 2 and 9, ADR-0031 and E3.5's given decisions (the Sıra in the queue
// layout: bilet 10; Görevler and Duyurular in the Peek until E4: bilet 11). A new pattern or mode is an ADR first.

type Kalip = {
  ad: string
  // The part a screen renders for this pattern, and its files (the manifesto test checks they exist).
  parca: string
  dosyalar: string[]
  // The source of a screen file that uses the part (checked for screens that name a file).
  imza?: RegExp
  // A named exception of a pattern family: at most two per family (spec K2).
  istisna?: 'liste-ve-kayit'
}

const DS = 'src/components/design-system'

const kaliplar = {
  // 1. Liste ve kayıt. The queue layout is the target of the queue, guide and Sıra; the full page is the list and settings
  // types' own pattern (ADR-0029 madde 2). Peek is the family's one named exception.
  'kuyruk-bolmesi': { ad: 'Kuyruk bölmesi', parca: 'QueueLayout', dosyalar: [`${DS}/queue-layout.tsx`], imza: /<QueueLayout\b/ },
  peek: { ad: 'Peek', parca: 'RecordContainer mode="panel"', dosyalar: [`${DS}/record-container.tsx`], istisna: 'liste-ve-kayit' },
  'tam-sayfa-kayit': { ad: 'Tam sayfa kayıt', parca: 'RecordContainer mode="page"', dosyalar: [`${DS}/record-container.tsx`] },
  'kayit-yigini': { ad: 'Kayıt yığını', parca: 'RecordStackStep', dosyalar: ['src/components/entity/record-stack-step.tsx', 'src/components/entity/record-stack.ts'] },
  // 2. Satır ve seçim.
  'liste-satiri': { ad: 'Liste satırı', parca: 'Row', dosyalar: [`${DS}/row.tsx`] },
  'sira-satiri': { ad: 'Sıra satırı', parca: 'PointRow', dosyalar: [`${DS}/point-row.tsx`] },
  'uzerine-gelme-ve-secili': { ad: 'Üzerine gelme ve seçili zemin', parca: 'Row', dosyalar: [`${DS}/row.tsx`] },
  'bagli-ad': { ad: 'Bağlantılı ad', parca: 'EntityLink', dosyalar: ['src/components/entity/entity-link.tsx', 'src/lib/record-links.ts'] },
  // 3. Baş satırları.
  'sayfa-basi': { ad: 'Sayfa başı', parca: 'PageHeader', dosyalar: [`${DS}/page-header.tsx`], imza: /<PageHeader\b/ },
  'kayit-basi': { ad: 'Kayıt başı', parca: 'BackLink, RecordActions, RecordMenu', dosyalar: [`${DS}/record-container.tsx`] },
  'bolum-basi': { ad: 'Bölüm başı', parca: 'SectionLabel', dosyalar: [`${DS}/section-label.tsx`] },
  'odak-karti': { ad: 'Odak kartı', parca: 'FocusCard', dosyalar: [`${DS}/focus-card.tsx`] },
  // 4. Yüzen ve açılan katmanlar.
  pencere: { ad: 'Pencere', parca: 'DecisionDialog', dosyalar: [`${DS}/decision-dialog.tsx`] },
  'gorev-penceresi': { ad: 'Görev penceresi', parca: 'TaskCompose', dosyalar: ['src/features/tasks/components/task-compose.tsx'] },
  'alttan-sayfa': { ad: 'Alttan sayfa', parca: 'RecordContainer mode="sheet", DecisionDialog (telefon)', dosyalar: [`${DS}/record-container.tsx`, `${DS}/decision-dialog.tsx`] },
  'onizleme-karti': { ad: 'Önizleme kartı', parca: 'HoverPreview', dosyalar: [`${DS}/hover-preview.tsx`] },
  'olay-karti': { ad: 'Olay kartı', parca: 'MonthGrid', dosyalar: [`${DS}/month-grid.tsx`] },
  'kisi-gun-cizelgesi': { ad: 'Kişi × gün çizelgesi', parca: 'RosterGrid', dosyalar: [`${DS}/roster-grid.tsx`] },
  'acilir-menu': { ad: 'Açılır menü', parca: 'Menu', dosyalar: [`${DS}/menu.tsx`] },
  // 5. Durumlar.
  'bos-durum': { ad: 'Boş durum', parca: 'EmptyLine', dosyalar: [`${DS}/empty-line.tsx`] },
  bulunamadi: { ad: 'Bulunamadı', parca: 'RecordMissing', dosyalar: [`${DS}/record-missing.tsx`] },
  'iskelet-ve-hata': { ad: 'İskelet ve hata bloğu', parca: 'ListSkeleton, RecordSkeleton, ErrorBlock', dosyalar: [`${DS}/skeletons.tsx`, `${DS}/error-block.tsx`] },
  durum: { ad: 'Durum', parca: 'Status', dosyalar: [`${DS}/status.tsx`] },
} satisfies Record<string, Kalip>

export type KalipKimligi = keyof typeof kaliplar
export const KALIPLAR: Record<KalipKimligi, Kalip> = kaliplar

type Ekran = {
  adres: string
  // ADR-0029 madde 2's screen type: the screen's intent, not its container. Gelen kutusu is a Kuyruk in the Peek
  // until E7; record-opening.ts keys that exception as 'gelen-kutusu', the test reaches it through the address.
  tip: 'kuyruk' | 'rehber' | 'sira' | 'takvim' | 'liste' | 'ayarlar'
  // How a record opens on the desktop (≥ 1280 px, fine pointer). On the phone and below it every screen is the full page.
  // A screen that opens no record of its own (Hesap) names its head instead.
  kalip: KalipKimligi
  // The screen file that renders the part (queue layout screens). Peek and the full page come from the opening table.
  dosya?: string
  acilis?: 'kuyruk-bolmesi'
  // An exception's end (the screen work that removes it, E4–E7) and its reason.
  bitis?: string
  gerekce?: string
}

export const EKRANLAR: Ekran[] = [
  { adres: '/management/approvals', tip: 'kuyruk', kalip: 'kuyruk-bolmesi', acilis: 'kuyruk-bolmesi', dosya: 'src/features/approvals/components/approvals-screen.tsx' },
  { adres: '/people', tip: 'rehber', kalip: 'kuyruk-bolmesi', acilis: 'kuyruk-bolmesi', dosya: 'src/features/people/components/people-screen.tsx' },
  { adres: '/points', tip: 'sira', kalip: 'kuyruk-bolmesi', acilis: 'kuyruk-bolmesi', dosya: 'src/features/points/components/points-screen.tsx' },
  { adres: '/calendar', tip: 'takvim', kalip: 'peek', bitis: 'E5', gerekce: 'ay ızgarası daralmaz; E5 "tıkta kayıt" (ADR-0029 m9)' },
  { adres: '/dashboard', tip: 'kuyruk', kalip: 'peek', bitis: 'E7', gerekce: 'gelen kutusu kuyruğu kendi işinde (gezinme modeli §5)' },
  { adres: '/tasks', tip: 'liste', kalip: 'peek', bitis: 'E4', gerekce: 'liste ve kayıt sayfası E4\'te (E3.5 bilet 11, ADR-0029 m9)' },
  { adres: '/announcements', tip: 'liste', kalip: 'peek', bitis: 'E4', gerekce: 'liste ve kayıt sayfası E4\'te (E3.5 bilet 11, ADR-0029 m9)' },
  // Hesap opens no record: a settings page with the page head and its own way back (ADR-0029 madde 4 and 5).
  { adres: '/account', tip: 'ayarlar', kalip: 'sayfa-basi', dosya: 'src/features/account/account-screen.tsx' },
]

// The layout modes of the shared parts, each a pattern. `tur` reads the union of the mode's values from the part.
export const KIPLER = {
  kap: {
    dosya: `${DS}/record-container.tsx`,
    tur: /\bmode:\s*((?:'[a-z-]+'\s*\|?\s*)+)/,
    kipler: { panel: 'peek', page: 'tam-sayfa-kayit', sheet: 'alttan-sayfa' } as Record<string, KalipKimligi>,
  },
  acilis: {
    dosya: 'src/components/entity/record-opening.ts',
    tur: /type Opening\s*=\s*((?:'[a-z-]+'\s*\|?\s*)+)/,
    kipler: { bolme: 'kuyruk-bolmesi', onizleme: 'peek', sayfa: 'tam-sayfa-kayit' } as Record<string, KalipKimligi>,
  },
  yigin: {
    dosya: 'src/components/entity/record-stack-step.tsx',
    tur: /view:\s*\(mode:\s*((?:'[a-z-]+'\s*\|?\s*)+)\)/,
    kipler: { pane: 'kuyruk-bolmesi', page: 'tam-sayfa-kayit' } as Record<string, KalipKimligi>,
  },
}
