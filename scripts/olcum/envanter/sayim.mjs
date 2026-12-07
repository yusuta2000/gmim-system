// Arayüz envanteri sayımı: ölçümleri kalıba ayırır, kalıp başına farklı uygulamaları sayar, temel çizgiyle karşılaştırır.
// Tarayıcı yok; testi src/test/envanter-sayim.test.ts. Runbook: docs/runbooks/arayuz-envanteri.md
//
// Anahtar = bir uygulamanın ölçülen biçimi (parça, yer, yapı). Veriyle değişen piksel (satır yüksekliği, oran) anahtara
// girmez; böylece demo verisi değişince sayı oynamaz. 1440 ve 1280 aynı cihazdır (masaüstü); 390 telefondur.

export const KALIPLAR = {
  'liste-kayit': 'Liste + açık kayıt yerleşimi',
  'olay-karti': 'Takvim olay kartı',
  'liste-satiri': 'Liste satırı',
  'uzerine-gelme': 'Üzerine gelme zemini',
  'secili-zemin': 'Seçili satır zemini',
  'geri-baglantisi': 'Geri bağlantısı ve kayıt başı',
  'bolum-basi': 'Bölüm etiketi ve bölüm başı eylemi',
  'sayfa-basi': 'Sayfa başı',
}

// Ölçülen yerleşimin etiketi: envanter.mjs tarayıcıda bunları yazar (sabiti sayfaya argümanla verir), sayım bunları okur.
// Etiket yalnız burada değişir; bilinmeyen etiket sayımı durdurur (yerlesimKalibi).
export const YERLESIM = {
  liste: 'yalnız liste',
  kuyruk: 'kuyruk',
  yanKap: 'yan kap',
  peek: 'Peek (yüzen panel)',
  tamSayfa: 'tam sayfa',
  alttanSayfa: 'alttan sayfa',
  olayKarti: 'olay kartı (açılır)',
}

const KAP = {
  [YERLESIM.kuyruk]: 'QueueLayout: liste 400 | kayıt kalan, kıl çizgi',
  [YERLESIM.yanKap]: 'RecordContainer side: liste daralır | kayıt 420+32, kıl çizgi',
  [YERLESIM.peek]: 'RecordContainer panel: 420 yüzen, liste daralmaz, gölge',
  [YERLESIM.tamSayfa]: 'RecordContainer page: tam sayfa',
  [YERLESIM.alttanSayfa]: 'RecordContainer sheet: alttan sayfa',
  [YERLESIM.olayKarti]: 'EventCard: açılır kart, takvimin üstünde',
}

// Kalıp kural tablosu: ölçülen yerleşim hangi kalıba aittir. Takvimde olaya tıklayınca açılan kart (masaüstünde
// EventCard, telefonda alttan sayfa) liste + kayıt kabı değildir: ADR-0017 madde 4 onu ayrı kalıp olarak tutar.
// 2026-12-06 envanteri kartı "Peek beklenir" diye liste + kayıt sayısına katmıştı; bu kural o yanılgıyı kapatır.
function yerlesimKalibi(m) {
  const tur = m.yerlesim.tur
  if (tur !== YERLESIM.liste && !(tur in KAP)) throw new Error(`bilinmeyen yerleşim etiketi "${tur}" (${m.ekran} ${m.durum}); etiketler sayim.mjs YERLESIM'de`)
  if (m.durum === 'liste' || tur === YERLESIM.liste) return null
  if (tur === YERLESIM.olayKarti || (m.ekran === 'takvim' && m.durum === 'kart')) return 'olay-karti'
  return 'liste-kayit'
}

const zeminAnahtari = (z) => {
  const yer = z.satirOrani >= 0.98 ? 'tam satır' : `kısmi: ${[z.solTasma < 0 && 'solda boşluk', z.sagEksik > 0 && 'sağda boşluk'].filter(Boolean).join(', ') || 'satırdan dar'}`
  return `${z.eleman} · ${yer} · köşe ${z.kose}`
}

const geriYeri = (g, w) =>
  g.ustBar && w < 1024 ? 'telefon üst çubuğu'
    : /stack-head/.test(g.yer) ? 'yığın başı (stack-head)'
      : /record-head < part=record-panel/.test(g.yer) ? 'Peek başı (record-head)'
        : /record-head < part=record-page/.test(g.yer) ? 'kayıt sayfası başı (record-head)'
          : /queue-record/.test(g.yer) ? 'kuyruk kaydının üstü'
            : /screen-back|header/.test(g.yer) ? 'sayfa başı (PageHeader)'
              : g.yer === 'main' ? 'sayfa başı (ScreenReturn)' : g.yer

const sayfaBasi = (m) => {
  const b = m.bas
  const eylem = b.eylemler.length ? (b.eylemler.every((e) => e.ayniSatir) ? 'başlık satırında' : 'ayrı satırda') : 'yok'
  return `başlık ${b.font} ${m.w < 1024 ? 'üst çubukta' : 'panel başı satırında'}${b.aciklama ? ' + açıklama ' + (b.aciklama.ayniSatir ? 'aynı satır' : 'alt satır') : ''}${b.gorunumSatiri ? ' + görünüm satırı' : ''} · eylem ${eylem}`
}

// Bir ölçümden [kalıp, anahtar, görüntü adı] üçlüleri.
function uygulamalar(m) {
  const out = []
  const k = yerlesimKalibi(m)
  if (k) out.push([k, KAP[m.yerlesim.tur], m.goruntu?.yerlesim])
  if ((m.durum === 'liste' || m.durum === 'kayit') && m.satir.length) {
    const s = m.satir[0]
    // PointRow'un meta sütunları masaüstünde `contents`: kutusu yok; görsel satır sayısı yükseklikten.
    const gorsel = s.parca === 'point-row' ? (s.h < 50 ? 1 : 2) : s.gorselSatir
    out.push(['liste-satiri', `${s.parca === 'row' ? 'Row' : s.parca === 'point-row' ? 'PointRow' : s.parca} · dolgu ${s.dolgu} · ${gorsel} satır · başlık ${s.baslik?.font ?? '-'}`, m.goruntu?.satir])
  }
  if (m.hover?.length && (m.durum === 'liste' || ['onaylar', 'personel', 'sira'].includes(m.ekran))) out.push(['uzerine-gelme', zeminAnahtari(m.hover[0]), m.goruntu?.hover])
  if (m.secili) out.push(['secili-zemin', zeminAnahtari(m.secili), m.goruntu?.secili])
  if (m.geri.length) { const g = m.geri[0]; out.push(['geri-baglantisi', `${geriYeri(g, m.w)} · ${g.konum} · ${g.font} ${g.renk}`, m.goruntu?.geri]) }
  if (m.durum !== 'ic-kayit') for (const b of m.bolum) {
    const eylem = b.eylem.filter((e) => e.konum !== 'üstte')
    out.push(['bolum-basi', `${b.etiket} ${b.font} ${b.renk} alt boşluk ${b.altBosluk}${eylem.length ? ' · eylem ' + eylem.map((e) => e.konum).join('/') : ''}`, m.goruntu?.bolum])
  }
  if (m.durum === 'liste' && m.bas) out.push(['sayfa-basi', sayfaBasi(m), m.goruntu?.bas])
  return out
}

const cihaz = (w) => (w >= 1280 ? 'masaustu' : 'telefon')
const durumu = (m) => `${m.ekran}|${m.durum}|${m.rol}|${m.w}`

/** @typedef {{ sayi: number, anahtarlar: string[], ornekler?: Record<string, { ornek: string[], goruntu: string | null }> }} Uygulamalar */
/** @typedef {{ kaliplar: Record<string, Record<string, Uygulamalar>>, kapsam: string[] }} Sayim */

// olcumler: envanter.mjs çıktısındaki ölçümler, her birine rol ve w eklenmiş.
/** @param {any[]} olcumler @returns {Sayim} */
export function say(olcumler) {
  const kaliplar = {}
  for (const id of Object.keys(KALIPLAR)) kaliplar[id] = { masaustu: {}, telefon: {} }
  for (const m of olcumler) for (const [k, anahtar, goruntu] of uygulamalar(m)) {
    const yer = kaliplar[k][cihaz(m.w)]
    yer[anahtar] ??= { ornek: [], goruntu: null }
    yer[anahtar].ornek.push(durumu(m))
    yer[anahtar].goruntu ??= goruntu ?? null
  }
  const sonuc = {}
  for (const [k, c] of Object.entries(kaliplar)) {
    sonuc[k] = {}
    for (const [d, anahtarlar] of Object.entries(c)) sonuc[k][d] = { sayi: Object.keys(anahtarlar).length, anahtarlar: Object.keys(anahtarlar).sort(), ornekler: anahtarlar }
  }
  return { kaliplar: sonuc, kapsam: [...new Set(olcumler.map(durumu))].sort() }
}

// Kırmızı: bir kalıbın bir cihazdaki uygulama sayısı arttı, ya da temel çizgide ölçülen bir durum bu koşuda yok.
/** @param {Sayim} temel @param {Sayim} simdi */
export function temelleKarsilastir(temel, simdi) {
  const satirlar = []
  for (const k of Object.keys(KALIPLAR)) for (const d of ['masaustu', 'telefon']) {
    const t = temel.kaliplar[k]?.[d] ?? { sayi: 0, anahtarlar: [] }, s = simdi.kaliplar[k][d]
    satirlar.push({
      kalip: k, cihaz: d, temel: t.sayi, simdi: s.sayi,
      durum: s.sayi > t.sayi ? 'artış' : s.sayi < t.sayi ? 'azalış' : 'aynı',
      yeni: s.anahtarlar.filter((a) => !t.anahtarlar.includes(a)),
      giden: t.anahtarlar.filter((a) => !s.anahtarlar.includes(a)),
    })
  }
  const eksik = temel.kapsam.filter((x) => !simdi.kapsam.includes(x))
  return { kirmizi: satirlar.some((x) => x.durum === 'artış') || eksik.length > 0, satirlar, eksik }
}

// Dolu kuyruklar ilk kaydı açar, yerinde seçim aynı bölmeleri korur (DESIGN.md, Ekran tipleri ve gezinme).
export function acilisSapmalari(olcumler) {
  const sapmalar = []
  for (const acilis of olcumler.filter((m) => m.durum === 'liste' && m.w >= 1280 && ['sira', 'onaylar', 'personel'].includes(m.ekran))) {
    const ad = `${durumu(acilis)}${acilis.tema ? '|' + acilis.tema : ''}`
    const kayit = olcumler.find((m) => m.ekran === acilis.ekran && m.rol === acilis.rol && m.w === acilis.w && m.tema === acilis.tema && m.durum === 'kayit')
    if (acilis.yerlesim.tur !== YERLESIM.kuyruk) sapmalar.push(`${ad}: açılışta bölme yok (${acilis.yerlesim.tur})`)
    if (acilis.seciliSatir !== 0 || !acilis.kayitBasligi) sapmalar.push(`${ad}: ilk kayıt açık ve seçili değil`)
    if (acilis.kapat || kayit?.kapat) sapmalar.push(`${ad}: kapat düğmesi var`)
    if (!kayit || !(kayit.seciliSatir > 0) || !kayit.kayitBasligi) sapmalar.push(`${ad}: ikinci seçim ölçülemedi`)
    else if (
      acilis.yerlesim.tur !== kayit.yerlesim.tur ||
      acilis.yerlesim.liste !== kayit.yerlesim.liste ||
      acilis.yerlesim.kayit !== kayit.yerlesim.kayit
    ) sapmalar.push(`${ad}: seçimle yerleşim yeniden dizildi`)
  }
  return sapmalar
}
