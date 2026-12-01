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
  notRanked: 'Sıralamaya dahil değil',
  firstInLine: 'Yeni görev için ilk öncelik',
  notSuccessRanking: 'Bu bir başarı sıralaması değildir.',
  inactiveHeading: 'Pasif kullanıcılar',
  loadError: 'Puan tablosu yüklenemedi',
  // D7 (brief §9.7): the list's name, the next-person block and its rule, the managers' section of passive people.
  listName: 'Puan listesi',
  nextPerson: 'Sıradaki kişi',
  rule: 'Yeni görev ilk ona verilir. Eşit puanda listedeki sıra korunur.',
  inactiveSection: 'Pasif kişiler',
}

export const DASHBOARD = {
  rankingRegion: 'Puan sıralaması',
  rankLabel: (rank: number) => `Sıra ${rank}`,
  pointsLabel: (points: number) => `${points} puan`,
}

// Words the design brief bans from the product ("1 = en düşük puan = yeni görev ilk ona"; no trophy or success language).
export const BANNED_RANKING_WORDS = /kupa|şampiyon|birincilik|başarı sırası|en başarılı/i

// The loading region's name, between pages and before the session is known.
export const LOADING = { page: 'Sayfa yükleniyor' }
