# improve-ui tur 2 — liste genişliği, kayıt paneli, takvim kartı ve altı kart — spec (2026-12-04)

**Hizmet ettiği sonuç:** sayfalar arasında geçerken hiçbir şey yerinden oynamasın. Panel açılınca sayfa yeniden dizilmesin. Kayıt paneli tek bir dille okunsun.
**Ölçü:** ölçüm betiği (`arayuz-katman.mjs`) ve panel ölçümü (`panel.mjs`) ile önce/sonra. Hedefler aşağıda; bitiş testlerle değil yeniden ölçümle belirlenir (improve-ui adım 9).
**Kararlar:** [ADR-0017](../../decisions/ADR-0017-liste-genisligi-panel-ve-kayit-gorunumu.md) (1-A, 2-X, 3-B, 4-K1; Fatih 2026-12-04 "evet"). Kartlar 2, 3, 4, 5, 6, 8 karar istemez; Fatih "altı kart da" dedi. Bunlara `ui/tabs.tsx` silme onayı dahil.
**Önce ölçümü:** `local-artifacts/olcum/2026-12-03-tur2/once/` (90 satır), `…/panel/panel.json`.

## Tahmin (sonuçtan önce)

| Ölçü (1440 px, Temsilci) | Bugün | Hedef |
|---|---|---|
| İçeriğin sağ kenarı, 8 sayfa | 849 · 913 · 993 · 1041 · 1399 | liste sayfaları 1399; okuma blokları 273 + okuma genişliği |
| Ana eylem düğmesinin sağ kenarı | 849–1399 | her sayfada 1399 |
| Panel açılınca ana düğme ve içerik | 1399 → 979 | yerinde (1399) |
| Sayfa boyu / pencere | 908 / 900 | 900 / 900 (her masaüstü genişliği) |
| Görevler ilk satırın üst kenarı | 190 | ≤ 110 |
| Masaüstü liste satırı | 61 px, iki satır | 44 px, tek satır |
| Paneldeki değer stilleri | 2 boyut, 2 ağırlık, 2 renk | 1 |
| Masaüstü menü / önizleme / takvim kartı açılışı | 150–200 ms | animasyon yok |
| axe | 2 | 0 |
| Gözetmen "•••" dokunma alanı çakışması | 16 px | 0 |

## Paketler, sıra ve dosya sahipliği

| # | Paket | Kim | Sıra | Dosyalar (yalnız bunlar) |
|---|---|---|---|---|
| P0 | Temel katman | ana oturum | 1 | `globals.css`, `app-shell.tsx`, `media.ts` (yeni), `use-desktop-pointer.ts`, `notice.tsx`, `month-grid.tsx` (yalnız matchMedia satırı), `features/calendar/supervisor-count.ts` (yeni), DESIGN.md; ayrıca 11 gereksiz rol ezmesi (mekanik değiştirme) |
| W1 | Liste ve görünüm satırı (1-A, kart 2) | alt ajan, **Opus orta** | 2, paralel | `row.tsx`, `page-header.tsx`, `segmented-switch.tsx`, `point-row.tsx`, `tasks-screen.tsx` ve filtre bileşeni, `people-screen.tsx`, `approvals-screen.tsx`, `dashboard-screen.tsx`, `announcements-screen.tsx`, `points-screen.tsx`, `reports-screen.tsx`, `account-screen.tsx`, `categories-screen.tsx`, `portal-loading.tsx`, `more-list.tsx`, `app/parcalar/showcase.tsx`, `ui/tabs.tsx` (silinir) |
| W2 | Kayıt paneli (3-B, kart 5) | alt ajan, **Opus orta** | 2, paralel | `record-grid.tsx`, `record-container.tsx`, `entity/record-navigation.tsx`, `entity/entity-records.tsx`, `person-record.tsx`, yeni `record-missing.tsx`, `design-system/index.ts` (yalnız W2), `exam-record.tsx`, `exam-edit.tsx`, `supervisor-form.tsx`, `supervisor-actions.tsx`, `task-record.tsx`, `task-record-page.tsx`, `task-reject-page.tsx`, `announcement-record.tsx`, `announcement-record-page.tsx` |
| W3 | Takvim (4-K1, 2-X takvim kısmı, kart 2 takvim kısmı) | alt ajan, **Sonnet orta** | 2, paralel | `month-grid.tsx` (P0'daki satır dışında), `calendar-month.tsx`, `event-card.tsx`, `calendar-screen.tsx` |
| R | İnceleme | `code-review` + bağımsız görsel inceleme (Sonnet orta) | 3 | — |
| M | Yeniden ölçüm + sarsma | ana oturum | 4 | `local-artifacts/olcum/2026-12-04-tur2-sonra/` |

Kurallar: masaüstü katman animasyonu için `globals.css`'teki `(min-width: 1024px) and (pointer: fine)` bloğu kullanılır; ayrı varyant yok. Alt ajanlar `globals.css`'e dokunmaz; token ya da kural gerekirse raporunda yazar, ana oturum ekler. W1 yeni modülü dosya yolundan içe aktarır; `design-system/index.ts`'i yalnız W2 değiştirir. Her ajan kendi testlerini koşar. Tam test, lint, tip ve build birleştirmede bir kez koşulur. Ajanlar commit atmaz; paket testleri geçince ana oturum commit'ler (push en sonda, Fatih onayıyla).

## P0 — Temel katman (ana oturum)

1. **Kart 8, sayfa 8 px uzun.** `app-shell.tsx` dış kabı masaüstünde akış bağlamı kurar ya da boşluk dış kabın iç boşluğu olur. İçerik panelinin `my-(--shell-gap)` boşluğu dışarı taşmamalı. Test: tarayıcıda her masaüstü genişliğinde `scrollingElement.scrollHeight === innerHeight`.
2. **Okuma genişliği token'ı:** `--read-w: 45rem`. Okuma bloğu `max-w-(--read-w)` kullanır, ekran sayı yazmaz.
3. **`focus-title` 18/500** (masaüstü ve telefon aynı oran; telefon değeri 20 → 18). Etkilenen: kayıt başlıkları, pencere başlıkları, bildirim paneli başlığı (17 kullanım, etki alanında).
4. **Kart 4, yeniden sınandı (uygulamada):** ADR-0009 üç soruyu bilerek ayırıyor: yerleşim genişliğe (`lg:`), dokunma boyutu dokunmatiğe (`any-pointer-coarse`), önizleme mi sayfa mı sorusu genişlik + ince imlece (`useDesktopPointer`) bakar. Onay penceresinin tablette ortada açılması bu kurala uygun; raporun "karışık" tablosu yanlıştı. Kalan gerçek iş: JS'te aynı sorgu üç yerde elle yazılıydı. `design-system/media.ts` (`WIDE_LAYOUT`, `DESKTOP_POINTER`) tek kaynak; `notice.tsx`, `month-grid.tsx`, `use-desktop-pointer.ts` oradan alır. `lg:not-any-pointer-coarse:` boyut kuralıdır, değişmez.
5. **Panel üstüne biner (2-X):** `body:has([data-part="record-panel"][data-state="open"]) #main-content { padding-right … }` kuralı silinir.
6. **Kart 3, hareket:** `.ds-menu` ve `.ds-preview` masaüstü katmanında animasyonsuz (ADR-0013 madde 5). Azaltılmış hareket bloğu masaüstü katmanında Peek, menü ve önizlemeye hareket eklemez.
7. **Kart 6:** Tailwind'in varsayılan geçiş süresi ve eğrisi `@theme` içinde bizim token'lara bağlanır (`--default-transition-duration: var(--dur-micro)`, `--default-transition-timing-function: ease`). Panel gölgesi `--panel-shadow` token'ı olur, `app-shell.tsx` onu kullanır. 11 gereksiz `text-ink` (rol zaten koyu) kaldırılır.
8. **Yardımcı:** `supervisorCount(assigned, required)` → `"3 atandı · 2 gerekli"`, testiyle.
9. **DESIGN.md:** "Liste sütunu en fazla 720 px" yerine 1-A kuralı; kayıt ızgarası satırı 3-B; `focus-title` değeri; masaüstü katman hareketi.

## W1 — Liste ve görünüm satırı

- **Row (masaüstü):** tek satır, 44 px. Başlık solda tek satırda kesilir; meta (durum etiketi dahil) ve değer sağda, sağa yaslı ve kesilebilir. Telefon iki satır kalır (`lg:` yerleşim; dokunmatik tablet de tek satır alabilir, hedef 44 px zaten).
- **Genişlik:** liste ekranlarının (Görevler, Personel, Onaylar, Duyurular, Puan Tablosu, puan satırı, haftalık program hariç — W3) sarmalayıcısındaki `max-w-*` kalkar. Okuma blokları (Gelen kutusu odak kartı, Raporlar değişiklik metni, Hesap, Barem formu) `max-w-(--read-w)` alır; `PageHeader` her durumda tam genişlikte kalır, ana eylem panelin sağ üstündedir. Gelen kutusunun listeleri tam genişlik.
- **Görünüm satırı (kart 2), Görevler masaüstü:** solda durum sekmeleri (`SegmentedSwitch`; mevcut durum filtresinin değerleri), sağda arama ve "Filtrele" düğmesi. Düğme kişi, kategori ve tarih alanlarını açılır yüzeyde gösterir (mevcut `FilterFields`, ui-sdk Popover; ADR-0004: bileşen davranışı ui-sdk'dan). Etkin filtre sayısı düğmede yazar. Telefon değişmez.
- **Raporlar:** `ui/tabs` yerine `SegmentedSwitch`. `ui/tabs.tsx` başka kullanım kalmazsa silinir (`rg` ile doğrula).
- Kendi dosyalarındaki "yüklenemedi" → "alınamadı".
- Testler: Row masaüstünde tek satır (yapı: başlık ve meta aynı satır kabında), ekranlarda `max-w-180|max-w-3xl|max-w-2xl|max-w-xl|max-w-160|max-w-\[40rem\]` kalmadığını tarayan bir test, görünüm satırının filtreyi URL'ye yazması.

## W2 — Kayıt paneli

- **RecordGrid tek stil:** anahtar satır değerleri diğer değerlerle aynı rol (`text-body`). `mt-5` fazladan boşluk kalkar. Ayrıntı satırı ("18:00 ile 20:00 arası") değerle aynı satırda, virgülle ("10 Aralık Perşembe, 18:00–20:00"). Başlık `text-focus-title` (P0'da 18/500).
- **Panel başı eylemleri:** `RecordContainer` başında bir eylem yuvası. Kayıt içeriği eylemlerini buraya koyar (React bağlamı + portal ya da eşdeğeri). Sınav: kalem ("Sınavı düzenle"), "•••" menüsü (içinde "Sınavı sil", tehlike rengi). Görev ve duyuru: aynı düzen (silme menüde). Gövde ortasındaki "Düzenle"/"Sınavı sil"/"Görevi sil"/"Duyuruyu sil" düğmeleri kalkar. Onay penceresi (`DecisionDialog`) aynen kalır. Telefonda kayıt sayfasında aynı yuva başlık satırında durur.
- **Gözetmen "•••" düğmeleri:** dokunma alanları üst üste binmez. Satır yüksekliği düğme yüksekliğinden küçük olamaz (masaüstü 28 px düğme, 32 px satır; dokunmatikte 44/44).
- **Gözetmen sayısı:** `supervisorCount` (P0) her yerde; "Gözetmen sayısı" etiketi "Gözetmen" olur.
- **Kart 5, kayıt bulunamadı:** yeni `RecordMissing({ noun, backHref, backLabel })`: başlık "<Ad> bulunamadı", cümle "Silinmiş olabilir ya da görme yetkiniz yok.", geri bağlantısı. Dört kayıt (görev, sınav, kişi, duyuru) bunu kullanır. Yükleme hatasında fiil "alınamadı".
- Testler: değer sütununda tek rol; eylem yuvası başlıkta; silme menüde ve onay penceresini açıyor; `RecordMissing` dört kayıtta; gözetmen menüsü kutuları çakışmıyor (sınıf değil yapı/ölçü ilişkisi).

## W3 — Takvim

- **Kart (4-K1):** masaüstü katmanında (`(min-width: 1024px) and (pointer: fine)`) açılış ve kapanış animasyonsuz (bugün `transition-[opacity,scale]`). Kalem simgesi yerine "Aç" yazılı düğme (Ar.Gör için de "Aç"). Kart içeriği panelin ilk satırlarıyla aynı biçim: "Ne zaman" (gün, saat aralığı tek satır), "Nerede", "Gözetmen" (`supervisorCount`). Gözetmen adları yalnız panelde.
- **Açık olay işareti (2-X):** adres çubuğunda açık kayıt varken (Peek parametresi) ilgili olay ızgarada dolu bölüm rengiyle işaretlenir.
- **Tek araç satırı (kart 2):** "Sınavlar / Haftalık program" sekmeleri, "Kimin takvimi" seçicisi ve "Ay / Hafta / Liste" aynı satırda; ay başlığı ve oklar altındaki satırda kalır. Telefon değişmez.
- Testler: kart masaüstünde `data-instant` ya da animasyonsuz sınıf; "Aç" bağlantısı Peek adresine gider; açık olay işaretli.

## Etki alanı

| Değişen | Tüketiciler / komşular | Bağ türü | Durum matrisi |
|---|---|---|---|
| Kabuk boşluğu (P0-1) | içerik paneli, kenar çubuğu başı (zil, kalem), Peek (`top` token'dan), bildirim paneli, kayıt alt çubuğu, Onaylar toplu çubuğu | bağlam varsayımı | 1440, 1280, 1024; panel kapalı/açık; bildirim açık |
| Liste genişliği (W1) | `PageHeader` eylemleri, toplu işlem çubuğu, boş/hata satırı, iskelet, Peek açıkken liste | kopya değer → tek token | 8 sayfa × Temsilci/Ar.Gör × 1440, 1280, 1024, 390 |
| Panel üstüne biner (P0-5) | Görevler satırının sağ ucu, takvim sağ sütunları, ana düğme | yer varsayımı | Peek açık × Görevler, Takvim, Personel × 1440, 1280 |
| `focus-title` (P0-3) | kayıt başlığı, karar penceresi, yeni görev penceresi, bildirim paneli, odak kartı, sınav düzenleme | — | her pencere açık, 1440 ve 390 |
| Sorgu sabitleri (P0-4) | bildirim konumu, takvim kartı kapanışı, Peek/sayfa seçimi | kopya değer → tek tanım | 1440, 1024, 390 |
| Panel başı eylemleri (W2) | kapatma düğmesi, telefonda geri bağlantısı ve üst çubuk | yer varsayımı | sınav/görev/duyuru × Temsilci/Ar.Gör × 1440, 390 |
| Takvim araç satırı (W3) | ay başlığı, oklar, Bugün, Ay/Hafta/Liste | — | Sınavlar ve Haftalık program × 1440, 1024, 390 |

## İnceleme ve ölçüm

- `code-review` (standartlar + bu spec), işi yapmayan ajanlarla.
- Görsel inceleme (Sonnet orta): yalnız önce/sonra görüntüleri, Linear görüntüleri ve `better-interface`; niyet verilmez. Birleşim yerlerine bakar: kenar hizası, çift çizgi, kayan çubuk, aynı köşe/çizgi/gölge.
- Yeniden ölçüm: `arayuz-katman.mjs` → `local-artifacts/olcum/2026-12-04-tur2-sonra/`, aynı senaryolarla; panel ölçümü yeniden.
- Sarsma: `PERTURB_CSS=':root{--read-w:60rem !important;--peek-w:30rem !important;--shell-gap:1.5rem !important}'`, Peek ve bildirim açık. Okuma blokları ve Peek izlemeli; liste ve ana düğme panelin kenarına göre izlemeli.

## Skill sırası

1. P0: `modern-web-guidance` (custom variant, margin collapse, media query) → `tdd` → `better-typography` (`focus-title`).
2. W1: `codebase-design` → `better-layout` → `ui-sdk` (açılır filtre yüzeyi) → `tdd`.
3. W2: `ui-sdk` (menü, odak) → `better-accessibility` (eylem yuvası, menü, dokunma alanı) → `better-writing` (bulunamadı, gözetmen sayısı) → `tdd`.
4. W3: `ui-sdk` (Popover) → Emil hareket: `.claude/skills/review-animations/SKILL.md` oku (model çağıramaz) → `tdd`.
5. R: `code-review` → `better-interface` (görsel inceleme).
6. Kayıt: `domain-modeling` (GLOSSARY: okuma genişliği, masaüstü katmanı, panel başı eylem yuvası), `learn-taste` (SKILL.md'yi oku).

## Çerçeve dışı

- Sınav görünümünün iki ayrı alan kararı (`ExamCardBody` / `ExamRecordBody`, ADR-0002 iki yerde): davranış işi, `/mattpocock-skills:improve-codebase-architecture` ile ayrı.
- Faz 2 I (iki sütunlu gelen kutusu), M'nin sağ tık menüsü, sayılı grup bandı.
- `hooks/use-mobile.ts` kullanılmıyor (ölü kod, yalnız not).
- Google Calendar çıtası ölçülmedi.
