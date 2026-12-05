// Screen copy that tests look for and a redesign may reword. A rewording changes one line here, not every test.
export const PAGE = {
  tasks: 'Görevler', approvals: 'Onaylar', announcements: 'Duyurular', people: 'Personel', categories: 'Puan baremleri',
  periods: 'Dönem yönetimi', import: 'Veri aktarımı', absence: 'Yurtdışı telafisi', reports: 'Raporlar',
  greeting: (name: string) => `Merhaba, ${name}`,
}

export const POINTS = {
  // Region of the ranked list; the disclaimer says it is a task queue, not a success ranking.
  queueRegion: 'Görevlendirme önceliği',
  queueRankLabel: (rank: number, total: number) => `Görevlendirme önceliği ${rank} / ${total}`,
  notRanked: 'Sırada değil',
  firstInLine: 'Yeni görev için ilk öncelik',
  notSuccessRanking: 'Bu bir başarı sıralaması değildir.',
  inactiveHeading: 'Pasif kullanıcılar',
  loadError: 'Görevlendirme sırası alınamadı',
  loading: 'Görevlendirme sırası yükleniyor',
  // E2 (ADR-0023): the screen's name, the list's name, the next-person block and its two-sentence rule, the download.
  title: 'Görevlendirme sırası',
  phoneTab: 'Sıra',
  listName: 'Görevlendirme sırası',
  nextPerson: 'Sıradaki kişi',
  rule: 'Puanı en düşük olan başta durur; yeni görev ilk ona verilir. Eşit puanda listedeki sıra korunur.',
  download: 'Görevlendirme sırasını indir',
  // E2 (ADR-0023 madde 1, ADR-0025): the reader's own place and the equal share with how it is worked out.
  ownPlace: 'Sizin yeriniz',
  fairShare: 'Eşit pay',
  deviationName: (points: number) => (points === 0 ? 'eşit payda' : `eşit payın ${String(Math.abs(points)).replace('.', ',')} puan ${points > 0 ? 'üstünde' : 'altında'}`),
  inactiveSection: 'Pasif kişiler',
}

export const DASHBOARD = {
  rankingRegion: 'Görevlendirme sırası',
  rankLabel: (rank: number) => `Sıra ${rank}`,
  pointsLabel: (points: number) => `${points} puan`,
}

// Words the design brief bans from the product ("1 = en düşük puan = yeni görev ilk ona"; no trophy or success language).
export const BANNED_RANKING_WORDS = /kupa|şampiyon|birincilik|başarı sırası|en başarılı/i
// Y8 (degismezler.md): the order of turns never speaks as a ranking or a points table.
export const BANNED_QUEUE_WORDS = /sıralama|puan tablosu|lider/i

// The loading region's name, between pages and before the session is known.
export const LOADING = { page: 'Sayfa yükleniyor' }
