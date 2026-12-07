import { GENISLIKLER } from './sorvey.mjs'
import { YERLESIM } from './sayim.mjs'

const MASAUSTU = GENISLIKLER.filter((w) => w >= 1280)
const TELEFON = [390]
const TEMSILCI = ['admin']
const AR_GOR = ['user']
const KAYIT = '[data-slot="queue-record"], [data-part="record-panel"], [data-part="record-page"]'
const YIGIN = ':is([data-slot="queue-record"], [data-part="record-panel"], [data-part="record-page"]) a[data-record-focus]:not([data-record-focus^="stack-own:"])'
const KISI_ADIMI = `${YIGIN}:is([data-record-focus^="period-task:"], [data-record-focus^="entity:exam:"])`
const DIALOG = '[role="dialog"], [role="alertdialog"]'

function rota(kimlik, url, secenekler = {}) {
  const durumlar = ['acilis']
  if (secenekler.kayit) durumlar.push('kayit')
  if (secenekler.yigin) durumlar.push('yigin')
  return { kimlik, url, durumlar, ...secenekler }
}

function katman(kimlik, url, hedef, tetikler = [], secenekler = {}) {
  return rota(kimlik, url, { hedef, tetikler, ...secenekler })
}

function kayitYolu(kimlik, url, hedefAdres, secici, secenekler = {}) {
  return rota(kimlik, url, { hedefAdres, secici, hedef: KAYIT, ...secenekler })
}

// Rota, kabuk ve yüzen yüzeyler ayrı. Olmayan durumlar rota tanımından çıkar; tetik bulunamazsa ölçüm eksiktir.
export const YUZEYLER = [
  rota('giris', '/', { hedef: 'main.login' }),
  rota('gelen', '/dashboard', { kayit: true, yigin: YIGIN, yiginAdaylari: 'a[href^="/dashboard?acik="]' }),
  rota('onaylar', '/management/approvals', { roller: TEMSILCI, kayit: true, yigin: YIGIN }),
  rota('gorevler', '/tasks', { kayit: true, yigin: YIGIN, yiginAdaylari: 'a[data-record-focus^="task:"]' }),
  rota('takvim', '/calendar', { kayit: true, yigin: YIGIN }),
  rota('haftalik-program', '/calendar?domain=schedule'),
  rota('sira', '/points', { kayit: true, yigin: KISI_ADIMI, yiginKaynak: { user: '/points/e2e-user-gmim' } }),
  rota('personel', '/people', { roller: TEMSILCI, kayit: true, yigin: KISI_ADIMI }),
  rota('duyurular', '/announcements', { kayit: true }),
  rota('hesap', '/account'),
  rota('diger', '/more', { genislikler: TELEFON }),
  rota('donem', '/management/periods', { roller: TEMSILCI }),
  rota('raporlar', '/management/reports', { roller: TEMSILCI }),
  katman('raporlar-gozetmenlik', '/management/reports', 'main', ['text=Gözetmenlik kontrol listesi'], { roller: TEMSILCI }),
  katman('raporlar-plan', '/management/reports', 'main', ['text=Düzeltme planı'], { uygulanmaz: () => 'Düzeltme planı yalnız yetkili plan sahibine gösterilir. GMİM test rollerinde plan sahibi yok.' }),
  rota('yurtdisi', '/management/absence', { roller: TEMSILCI }),
  rota('baremler', '/management/categories', { roller: TEMSILCI }),
  rota('veri-aktarimi', '/management/import', { roller: TEMSILCI }),
  kayitYolu('sira-kisi', '/points', '/points/', 'a[data-record-focus^="points-person:"]'),
  kayitYolu('personel-kisi', '/people', '/people/', 'a[data-record-focus^="personnel:"]', { roller: TEMSILCI }),
  kayitYolu('gorev-sayfasi', '/tasks', '/tasks/', 'a[data-record-focus^="task:"]'),
  kayitYolu('duyuru-sayfasi', '/announcements', '/announcements/', 'li[data-part="row"] a[href]'),
  rota('sinav-sayfasi', '/calendar/exams/demo-exam-1', { hedef: KAYIT }),
  rota('gorev-ret-sayfasi', '/tasks', { hedefAdres: '/tasks/', secici: 'a[data-record-focus^="task:"]', sonEk: '/reddet', roller: AR_GOR }),
  katman('kenar-cubugu', '/dashboard', 'nav[aria-label="Ana navigasyon"]', [], { genislikler: MASAUSTU }),
  katman('ust-cubuk', '/dashboard', 'header:has(button[aria-label^="Bildirimler"])', [], { genislikler: TELEFON }),
  katman('telefon-sekmeleri', '/dashboard', 'nav[aria-label="Mobil navigasyon"]', [], { genislikler: TELEFON }),
  katman('hesap-menusu', '/dashboard', `[role="menu"], ${DIALOG}`, ['button[aria-label^="Hesabım:"], button[aria-label^="Hesap menüsü:"]']),
  katman('bildirimler', '/dashboard', '[data-part="notification-panel"]', ['button[aria-label^="Bildirimler"]']),
  katman('sifre-penceresi', '/dashboard', DIALOG, ['button[aria-label^="Hesabım:"], button[aria-label^="Hesap menüsü:"]', 'text=Şifre değiştir']),
  katman('gorev-penceresi', '/dashboard', DIALOG, ['button[aria-label^="Yeni görev"]']),
  katman('gorev-filtreleri', '/tasks', `[role="menu"], ${DIALOG}, [data-state="open"][data-side]`, ['button:has-text("Filtrele")']),
  katman('duyuru-ekle', '/announcements', DIALOG, ['button:has-text("Yeni duyuru")'], { roller: TEMSILCI }),
  katman('duyuru-sil', '/announcements', DIALOG, ['li[data-part="row"] a[href]', 'button[aria-label*="işlemleri"]', '[role="menuitem"]:has-text("Sil")'], { roller: TEMSILCI }),
  katman('barem-ekle', '/management/categories', DIALOG, ['button:has-text("Yeni barem")'], { roller: TEMSILCI }),
  katman('personel-ekle', '/people', DIALOG, ['button:has-text("Yeni araştırma görevlisi")'], { roller: TEMSILCI }),
  katman('personel-islemleri', '/people', '[role="menu"]', ['button[data-record-focus^="personnel-menu:"]'], { roller: TEMSILCI }),
  katman('personel-kaldir', '/people', DIALOG, ['button[data-record-focus^="personnel-menu:"]', '[role="menuitem"]:has-text("Kaldır")'], { roller: TEMSILCI }),
  katman('personel-parola', '/people', DIALOG, ['button[data-record-focus^="personnel-menu:"]', '[role="menuitem"]:text-is("Parola sıfırla")'], { roller: TEMSILCI }),
  katman('daimi-gorev', '/people', DIALOG, ['button[data-record-focus^="personnel-menu:"]', '[role="menuitem"]:text-is("Daimi görevler")'], { roller: TEMSILCI }),
  katman('sira-indir', '/points', '[role="menu"]', ['button:has-text("İndir")'], { roller: TEMSILCI }),
  katman('donem-onayi', '/management/periods', DIALOG, ['button:has-text("Yeni döneme geç")'], { roller: TEMSILCI }),
  katman('aktarim-onayi', '/management/import', DIALOG, ['button:text-is("Önizle")', 'button:has-text("Senkronize et")'], { roller: TEMSILCI, excelOnizleme: true }),
  katman('telafi-onayi', '/management/absence', DIALOG, ['button:has-text("Hesapla")', 'button:has-text("Telafi puanını ekle")'], {
    roller: TEMSILCI,
    hazirlik: [
      { secici: '#absence-person', sec: 1 },
      { secici: '#absence-start', deger: '2026-11-19' },
      { secici: '#absence-end', deger: '2026-11-20' },
    ],
  }),
  katman('onaylar-ret', '/management/approvals', DIALOG, ['button:has-text("Reddet")'], { roller: TEMSILCI, telefonTetikleri: ['a[data-record-focus^="approval:"]'] }),
  katman('gelen-ret', '/dashboard', DIALOG, ['button:has-text("Reddet")'], { onayOdagi: true }),
  katman('gorev-sil', '/tasks', DIALOG, ['li[data-part="row"] a[href]', 'button[aria-label*="işlemleri"]', '[role="menuitem"]:has-text("Sil")'], { roller: TEMSILCI }),
  katman('sinav-ekle', '/calendar', DIALOG, ['button:has-text("Sınav ekle")'], { roller: TEMSILCI }),
  katman('sinav-karti', '/calendar', `[data-part="event-card"], ${DIALOG}`, ['[data-record-focus^="event:"]']),
  katman('sinav-duzenle', '/calendar/exams/demo-exam-1', DIALOG, ['button[aria-label="Sınavı düzenle"]'], { roller: TEMSILCI }),
  katman('sinav-sil', '/calendar/exams/demo-exam-1', DIALOG, ['button[aria-label="Sınav işlemleri"]', '[role="menuitem"]:text-is("Sınavı sil")'], { roller: TEMSILCI }),
  katman('gozetmen-secici', '/calendar/exams/demo-exam-1', '[role="listbox"]', ['[aria-label$="için gözetmen seç"]'], { roller: TEMSILCI }),
  katman('gozetmen-kaldir', '/calendar/exams/demo-exam-1', DIALOG, ['button[aria-label$="için işlemler"]', '[role="menuitem"]:text-is("Çıkar")'], { roller: TEMSILCI }),
  katman('gozetmen-degistir', '/calendar/exams/demo-exam-1', DIALOG, ['button[aria-label$="için işlemler"]', '[role="menuitem"]:text-is("Değiştir")'], { roller: TEMSILCI }),
  katman('program-ekle', '/calendar', DIALOG, ['button[aria-label="Takvim işlemleri"]', '[role="menuitem"]:text-is("Program ekle")'], { roller: TEMSILCI }),
  katman('haftalik-program-sil', '/calendar?domain=schedule', DIALOG, ['button[aria-label$="programını sil"]'], { roller: TEMSILCI, programOrnegi: true }),
  katman('raporlar-duzeltme', '/management/reports', DIALOG, [], { uygulanmaz: () => 'Bu karar penceresine yalnız yetkili plan sahibi erişir. GMİM test rollerinde plan sahibi yok.' }),
  katman('bagli-ad-onizleme', '/calendar/exams/demo-exam-1', '[data-part="hover-preview"]', [], { genislikler: MASAUSTU, hover: 'a[data-part="entity-link"]' }),
]

const masaustu = ({ w }) => w >= 1280
const telefon = ({ w }) => w === 390
const kayitlar = ['sira', 'onaylar', 'personel']
const yerBilgisi = {
  'E3.5': { sahip: 'E3.5 uygulayıcısı', vade: 'E3.7-03 öncesi' },
  'E3.7': { sahip: 'E3.7 uygulayıcısı', vade: 'E3.7 kabulü' },
  E4: { sahip: 'Görevler uygulayıcısı', vade: 'E4 kabulü' },
  E5: { sahip: 'Takvim uygulayıcısı', vade: 'E5 kabulü' },
  E6: { sahip: 'Görev penceresi uygulayıcısı', vade: 'E6 kabulü' },
  E7: { sahip: 'Gelen kutusu ve Ayarlar uygulayıcısı', vade: 'E7 kabulü' },
}
const ekranTipleri = 'DESIGN.md · Ekran tipleri ve gezinme'

function kural(yuzey, durum, kimlik, alan, beklenen, kalip, kaynak, kapanis, yer, gecerli) {
  return { yuzey, durum, kimlik, alan, beklenen, kalip, kaynak, kapanis, yer, ...yerBilgisi[yer], gecerli }
}

export const KURALLAR = [
  ...kayitlar.flatMap((y) => {
    const acilisYeri = y === 'sira' ? 'E3.5' : 'E3.7'
    const kalip = 'kuyruk-bolmesi'
    return [
      kural(y, 'acilis', 'ilk-secim', 'ilkSecili', true, kalip, ekranTipleri, 'Bölme ve kayıt açılışta görünür, ilk satır seçilidir.', acilisYeri, masaustu),
      kural(y, 'acilis', 'mobil-liste', 'yerlesim', YERLESIM.liste, kalip, ekranTipleri, 'Telefonda açılışta liste görünür.', 'E3.7', telefon),
      kural(y, 'kayit', 'yerinde-secim', 'bolmeSabit', true, kalip, ekranTipleri, 'Başka satır seçilince aynı bölmeler aynı genişlikte kalır.', acilisYeri, masaustu),
      kural(y, 'kayit', 'kapat-yok', 'kapat', false, 'kayit-basi', ekranTipleri, 'Kuyruk bölmesinin dibinde kapat düğmesi yoktur.', acilisYeri, masaustu),
    ]
  }),
  kural('gorevler', 'kayit', 'secili-satir', 'kayitSecili', true, 'uzerine-gelme-ve-secili', 'DESIGN.md · Kabuk', 'Açık görev listede seçili olarak işaretlenir.', 'E4', masaustu),
  kural('takvim', 'acilis', 'bugun-kosesi', 'bugunKosesiz', true, 'olay-karti', 'DESIGN.md · Köşe', 'Gün ızgarasının bugünkü hücresi köşesizdir.', 'E5', masaustu),
  kural('takvim', 'acilis', 'takvim-secici', 'takvimSeciciOlculeri', true, 'sayfa-basi', 'DESIGN.md · Giriş alanları', 'Takvim seçicisi kontrol ölçüsünü ve kenar rengini kullanır.', 'E5', ({ rol, w }) => rol === 'admin' && w >= 1280),
  ...YUZEYLER.flatMap(({ kimlik, durumlar }) => durumlar.map((durum) =>
    kural(kimlik, durum, 'yatay-tasma', 'yatayTasma', false, 'sayfa-basi', 'DESIGN.md · Layout', 'Yüzey ve görünüm yatay taşma yapmaz.', tasmaYeri(kimlik)),
  )),
]

function tasmaYeri(yuzey) {
  if (yuzey === 'gorev-filtreleri') return 'E4'
  if (yuzey === 'sinav-karti') return 'E5'
  if (yuzey === 'gorev-penceresi') return 'E6'
  if (yuzey === 'diger') return 'E7'
  return 'E3.7'
}
