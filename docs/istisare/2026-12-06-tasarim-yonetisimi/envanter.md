# Arayüz envanteri — 2026-12-06

Tür: ölçüm (Brad Frost arayüz envanteri). Sözleşme: [sozlesme.md](sozlesme.md) v2 adım 2. Dal `e3-5-gezinme`, yerel sunucu, staging verisi.

**Yöntem.** `scratchpad/envanter/envanter.mjs` (Playwright, `scripts/olcum/gezinme/lib.mjs` ile aynı yükleme; GET/HEAD/OPTIONS dışı her istek engellendi, koşu başına 1–2 istek durdu). Her ekran 1440, 1280 (masaüstü, fare) ve 390 (telefon, dokunmatik) genişlikte, Temsilci (`e2e-admin-gmim`) ve Ar.Gör (`e2e-user-gmim`) ile açıldı. Üç durum ölçüldü: liste, ilk satırdan açılan kayıt, kaydın içinden bir kişi kaydı. Görev ve duyuru kaydı ayrıca kendi adresinden açıldı. Takvimde önce olay kartı, sonra karttaki bağlantı ölçüldü. Ölçüler `getComputedStyle` ve `getBoundingClientRect` ile alındı. Üzerine gelme zemini için satırın başlığına gelindi; satırın bütün alt öğelerinin zemini önce ve sonra karşılaştırıldı. Renkler token adına çevrildi.

- Ham veri: `local-artifacts/olcum/envanter/2026-12-06/sonuc.json` (116 ölçüm)
- Kırpılmış görüntüler: `local-artifacts/olcum/envanter/2026-12-06/ekran/` (yerlesim-, bas-, satir-, hover-, secili-, geri-, bolum- önekli; ad: `<kalıp>-<ekran>-<durum>-<rol>-<genişlik>.png`)
- Yan yana görüntü dizini (kalıp başına, uymayan kırmızı çerçeveli): `local-artifacts/olcum/envanter/2026-12-06/yan-yana.html`
- Betikler: `/private/tmp/claude-501/s/343859434248/scratchpad/envanter/envanter.mjs`, `ozet.mjs`

**"Farklı uygulama" nasıl sayıldı.** Aynı niyetin ölçülen biçimi (parça, ölçü, yer) bir anahtar oldu. 1440 ve 1280'in aynı biçimi tek anahtardır. Masaüstü ve telefon ayrı anahtardır, ama bunlar tasarlanmış kırılımdır; yorumda "gerçek fark" ayrıca yazıldı.

## Hipotezle karşılaştırma

Hipotez (sözleşme §6): en az 3 kalıpta 2+ farklı uygulama (liste+kayıt yerleşimi, seçili/hover zemini, geri bağlantısının yeri).

**Doğrulandı, beklenenden geniş.** Altı kalıbın beşinde gerçek fark var. Yalnız sayfa başı tek parça (`PageHeader`); onda da fark DESIGN.md'nin kendi içinde.

| Kalıp | Örnek | Farklı uygulama (ham anahtar) | Gerçek fark (tasarlanmış kırılım hariç) | DESIGN.md'ye uymayan |
|---|---|---|---|---|
| 1. Liste + seçili kayıt yerleşimi | 74 | 6 | **5 kap**, masaüstünde aynı niyet için 4: `QueueLayout`, `RecordContainer side`, `RecordContainer panel` (Peek), `RecordContainer page`; ayrıca Takvim'in `EventCard`'ı | 20 |
| 2. Liste satırı | 37 | 8 | 2 parça (`Row`, `PointRow`); masaüstünde 3 biçim: tek satır 44 px, iki satır 61 px (400 px kuyruk listesi ve 1280'de daralan Sıra), `PointRow` 39 px | 12 |
| 3a. Üzerine gelme zemini | 24 | 3 | 3 genişlik: satır + 12 px taşma (%102), Personel %93, Onaylar %68 | 4 |
| 3b. Seçili satır zemini | 10 | 2 | zemini taşıyan öğe farklı (`line-box` ya da bağlantı), ikisi de tam satır | 0 |
| 4. Geri bağlantısı / kayıt başı | 48 | 9 | tek parça (`BackLink`), **5 yer**: Peek başı, kayıt sayfası başı, yığın başı, sayfa başı (`ScreenReturn`), telefon üst çubuğu | 0 (tabloda 1: iskelette alınmış ölçüm; +2 içerik sorunu, aşağıda) |
| 5. Bölüm etiketi ve "Tümü (N)" | 28 | 6 | etiket tek biçim (13/600 ink-muted); alt boşluk 8 ya da 0; "Tümü (N)" etiket satırında, gezinme modeli "altında" der | 3 |
| 6. Sayfa başı | 42 | 6 | tek parça; masaüstü 13/500 başlık, telefon üst çubukta 17/600; DESIGN.md:265 24/600 ve 28/600 ister | 2 (+42'si hiyerarşi tablosuyla çelişir) |

## En büyük üç sapma

1. **Aynı iş (listeden kayıt açmak) masaüstünde dört farklı kapta açılıyor.** Onaylar ve Personel `QueueLayout` (liste 400 px, kayıt kalan genişlik, kıl çizgi). Görevlendirme sırası `RecordContainer side`: liste daralıyor (1440'ta 674, 1280'de 514 px), kayıt 452 px, araya 32 px boşluk + kıl çizgi. Gelen kutusu, Duyurular ve Takvim'in ikinci adımı 420 px yüzen Peek. Görevler tam sayfa. DESIGN.md:369 "Peek E4'e kadar kalır" ve :390/:433 "kişi kaydı sayfa geçişiyle" der; Görevler (10 örnek) ve Sıra (6 örnek) buna uymuyor. Takvim'de olaya tıklayınca önce 360 px açılır kart (`event-card.tsx`) geliyor; DESIGN.md:420 "Bloğa tıklayınca Peek" der (4 örnek).
2. **Onaylar ve Personel'de üzerine gelme zemini satırın bir kısmını kaplıyor, seçili zemin ise tamamını.** Onaylar: zemin 238 / 351 px (%68); solda onay kutusu (24 px), sağda puan alanı (89 px) dışarıda. Personel: 327 / 351 px (%93); sağda "⋯" menüsü (36 px) dışarıda. Neden: `Row` üzerine gelme zeminini bağlantıya veriyor (`src/components/design-system/row.tsx:106`, onay kutusunun yanındaki sarmal `:126`). Seçili zemini ise bütün satırı saran `line-box`'a veriyor (`:150`). Aynı satırda iki farklı genişlik var. Fatih'in gözlemini ölçü doğruluyor. Diğer bütün listelerde zemin satırdan 12 px taşıyor (%102).
3. **Masaüstünde satır iki satıra düşüyor ve 61 px oluyor.** 400 px kuyruk listesinde (Onaylar, Personel) `Row` kap sorgusuyla iki satıra geçiyor. 1280'de daralan Sıra listesinde de `PointRow` iki satıra geçiyor. DESIGN.md:288 "liste satırı tek satır, 44 px" ve :429 "768 px ve üstünde tek satır" der. E1 logbook'unda açık kalan "61 px vs 44 px" kararı hâlâ açık. Ayrıca DESIGN.md kendi içinde çelişiyor: :288 44 px, :292 40 px. `PointRow` 39 px, `Row` 44 px.

## Kalıp kalıp notlar

**1. Yerleşim.** Telefonda bütün ekranlar tam sayfa; tek istisna Takvim, alttan sayfa açıyor (2 örnek; DESIGN.md:392 tam sayfa der, gezinme-modeli §3.3 "alttan sayfa yalnız pencereler için" der; tablo bunu ayrı anahtar olarak saydı, uymayan sayısına katmadı). Ayraçlar da üç türlü: kuyrukta `border-right` kıl çizgi; yan kapta `border-left` kıl çizgi + 32 px boşluk; Peek'te gölge. Kayıt genişlikleri üç türlü: kalan (790 / 630 px), 452 px, 420 px. Duyuru kendi adresinden açılınca da masaüstünde listenin üstünde Peek çıkıyor (`/announcements/<id>`).

**2. Satır.** Başlık ve meta rolleri her yerde DESIGN.md'ye uygun (masaüstü 13/500 ink + 13/450 ink-muted; telefon 16/500 + 14/450). Fark yükseklik ve satır sayısında. Telefonda 75, 97 ve 99 px'lik satırlar var: uzun meta (Personel'de e-posta, Görevler'de durum) sarıyor. Bunlar DESIGN.md:292'nin "en az 56 px" kuralına uyuyor. `PointRow`'un meta satırı 16/400 ink (sayı sütunları); DESIGN.md:291 bu satırı "üç parça" kuralından ayrık tutuyor.

**3. Zemin.** Token her yerde doğru: üzerine gelince `surface-hover`, seçilince `surface-selected`, 8 px köşe (`--radius-control`). Sorun yalnız genişlik (yukarıda 2. sapma). Sıra'da seçili zemini bağlantı taşıyor, Onaylar ve Personel'de `line-box`; sonuç ikisinde de tam satır.

**4. Geri bağlantısı.** Tek parça `BackLink` (`record-container.tsx`): masaüstü 13/500, telefon 16/500, `accent-gmim-ink`, ikon başlığın 4 px solunda (bilerek `-ml-1`). Her yerde başlığın üstünde, kendi satırında. Telefonda üst çubuğun ortasında. Yer olarak beş kap var ama görünüş aynı; bu kalıp en tutarlısı. İki içerik sorunu var:
- Hesap'a adres çubuğundan gidince de "‹ Gelen kutusu" çıkıyor (6/6 örnek). Ölçüm sırası Duyurular'dan sonra Hesap'tı; oturumda kalan bir kaynak olabilir. Ayrı doğrulanmalı.
- Temsilci, Sıra'nın yan kabındaki kişi bağlantısına basınca `/people/<id>`'ye geçiyor: menü Personel'e dönüyor, geri bağlantısı "‹ Emre AYDIN" (açık olan kişinin kendi adı). DESIGN.md:390 "‹ Görevlendirme sırası" der. Ar.Gör aynı yerde Sıra'da kalıyor.
- Personel'de bir ölçüm (1280, yığın) kayıt iskeletteyken alındı; "396 px" sapması ölçüm hatasıdır, sayılmadı.

**5. Bölüm etiketi.** 124 / 137 ham örnekte `SectionLabel` aynı: 13/600, ink-muted, alt boşluk 8 px, h2 ya da h3. İlişkili görev bölümünde (`related-tasks.tsx`) alt boşluk 0 ve "Tümü (N)" etiketin satırında sağda. gezinme-modeli.md:49 "altında 'Tümü (80)' yazar" der; DESIGN.md:396 yalnız "yerinde" der. Bu bir belge çelişkisi; uygulama tek biçimde.

**6. Sayfa başı.** Tek parça `PageHeader`: masaüstünde 44 px yapışkan satır, başlık 13/500, eylem aynı satırda sağda; telefonda başlık üst çubukta 17/600, eylemler alt satırda. DESIGN.md:265 `page-title` için masaüstü 24/600, telefon 28/600 der; :288 ise 44 px başlık satırı der. İkisi aynı anda olamaz; DESIGN.md'nin hiyerarşi tablosu eskimiş. Takvim'de iki eylem var ("Sınav ekle", "Program ekle"); DESIGN.md:289 "en fazla bir ana eylem" der.

## Dışarıda kalan

- Boş durum ve kayıt başlığı (`focus-title`) kalıpları ölçülmedi; sözleşme §7 adım 2'de var. Üst seçenek: aynı betiğe iki ölçüm daha, ~20 dk.
- Başkan ve Dekan rolleri ölçülmedi. Üst seçenek: `walk.mjs` gibi dört rol, ~10 dk koşu.
- Karanlık tema ölçülmedi.
- Takvim'in telefonda ikinci adımı açılamadı (alttan sayfadan kayıt bağlantısı bulunamadı).
- Hesap'taki "‹ Gelen kutusu" ve Sıra → Personel geçişi yalnız gözlem; neden araştırılmadı.

---

# Ölçüm tabloları

Tablolar `ozet.mjs` ile `sonuc.json`'dan üretildi. "Uyuyor mu" sütunu DESIGN.md satırını adıyla verir. Kalıp başına her anahtarın yanında bir örnek görüntünün yolu var; bütün görüntüler yan yana `yan-yana.html`'de.

### 1. Liste + seçili kayıt yerleşimi

| Ekran | Durum | Genişlik | Rol | Parça (dosya) | Liste px | Kayıt px | Ayraç | Adres | Uyuyor mu |
|---|---|---|---|---|---|---|---|---|---|
| Duyuru kaydı (adres) | dogrudan | 390 | Temsilci | RecordContainer mode="page" (record-container.tsx) | 0 | 350 | yok | `/announcements/demo-ann-2` | evet |
| Duyuru kaydı (adres) | dogrudan | 390 | Ar.Gör | RecordContainer mode="page" (record-container.tsx) | 0 | 350 | yok | `/announcements/demo-ann-2` | evet |
| Duyuru kaydı (adres) | dogrudan | 1280 | Temsilci | RecordContainer mode="panel" (record-container.tsx) | 968 | 420 | gölge var; liste daralmaz (üstüne biner) | `/announcements/demo-ann-2` | evet |
| Duyuru kaydı (adres) | dogrudan | 1280 | Ar.Gör | RecordContainer mode="panel" (record-container.tsx) | 968 | 420 | gölge var; liste daralmaz (üstüne biner) | `/announcements/demo-ann-2` | evet |
| Duyuru kaydı (adres) | dogrudan | 1440 | Temsilci | RecordContainer mode="panel" (record-container.tsx) | 1128 | 420 | gölge var; liste daralmaz (üstüne biner) | `/announcements/demo-ann-2` | evet |
| Duyuru kaydı (adres) | dogrudan | 1440 | Ar.Gör | RecordContainer mode="panel" (record-container.tsx) | 1128 | 420 | gölge var; liste daralmaz (üstüne biner) | `/announcements/demo-ann-2` | evet |
| Duyurular | kayit | 390 | Temsilci | RecordContainer mode="page" (record-container.tsx) | 0 | 350 | yok | `/announcements/demo-ann-1` | evet |
| Duyurular | kayit | 390 | Ar.Gör | RecordContainer mode="page" (record-container.tsx) | 0 | 350 | yok | `/announcements/demo-ann-1` | evet |
| Duyurular | kayit | 1280 | Temsilci | RecordContainer mode="panel" (record-container.tsx) | 968 | 420 | gölge var; liste daralmaz (üstüne biner) | `/announcements/demo-ann-1` | evet |
| Duyurular | kayit | 1280 | Ar.Gör | RecordContainer mode="panel" (record-container.tsx) | 968 | 420 | gölge var; liste daralmaz (üstüne biner) | `/announcements/demo-ann-1` | evet |
| Duyurular | kayit | 1440 | Temsilci | RecordContainer mode="panel" (record-container.tsx) | 1128 | 420 | gölge var; liste daralmaz (üstüne biner) | `/announcements/demo-ann-1` | evet |
| Duyurular | kayit | 1440 | Ar.Gör | RecordContainer mode="panel" (record-container.tsx) | 1128 | 420 | gölge var; liste daralmaz (üstüne biner) | `/announcements/demo-ann-1` | evet |
| Gelen kutusu | kayit | 390 | Temsilci | RecordContainer mode="page" (record-container.tsx) | 0 | 350 | yok | `/dashboard?acik=exam:demo-exam-1` | evet |
| Gelen kutusu | ic-kayit | 390 | Temsilci | RecordContainer mode="page" (record-container.tsx) | 0 | 350 | yok | `/dashboard?acik=person:e2e-user-gmim` | evet |
| Gelen kutusu | kayit | 390 | Ar.Gör | RecordContainer mode="page" (record-container.tsx) | 0 | 350 | yok | `/dashboard?acik=task:demo-task-e2e-user-gmim-1` | evet |
| Gelen kutusu | kayit | 1280 | Temsilci | RecordContainer mode="panel" (record-container.tsx) | 968 | 420 | gölge var; liste daralmaz (üstüne biner) | `/dashboard?acik=exam:demo-exam-1` | evet |
| Gelen kutusu | ic-kayit | 1280 | Temsilci | RecordContainer mode="panel" (record-container.tsx) | 968 | 420 | gölge var; liste daralmaz (üstüne biner) | `/dashboard?acik=person:e2e-user-gmim` | evet |
| Gelen kutusu | kayit | 1280 | Ar.Gör | RecordContainer mode="panel" (record-container.tsx) | 968 | 420 | gölge var; liste daralmaz (üstüne biner) | `/dashboard?acik=task:demo-task-e2e-user-gmim-1` | evet |
| Gelen kutusu | kayit | 1440 | Temsilci | RecordContainer mode="panel" (record-container.tsx) | 1128 | 420 | gölge var; liste daralmaz (üstüne biner) | `/dashboard?acik=exam:demo-exam-1` | evet |
| Gelen kutusu | ic-kayit | 1440 | Temsilci | RecordContainer mode="panel" (record-container.tsx) | 1128 | 420 | gölge var; liste daralmaz (üstüne biner) | `/dashboard?acik=person:e2e-user-gmim` | evet |
| Gelen kutusu | kayit | 1440 | Ar.Gör | RecordContainer mode="panel" (record-container.tsx) | 1128 | 420 | gölge var; liste daralmaz (üstüne biner) | `/dashboard?acik=task:demo-task-e2e-user-gmim-1` | evet |
| Görev kaydı (adres) | dogrudan | 390 | Temsilci | RecordContainer mode="page" (record-container.tsx) | 0 | 350 | yok | `/tasks/cmx4d3vsk001zpjhosnjyq3eq` | evet |
| Görev kaydı (adres) | dogrudan | 390 | Ar.Gör | RecordContainer mode="page" (record-container.tsx) | 0 | 350 | yok | `/tasks/demo-task-demo-exam-1-0` | evet |
| Görev kaydı (adres) | dogrudan | 1280 | Temsilci | RecordContainer mode="page" (record-container.tsx) | 0 | 966 | yok | `/tasks/cmx4d3vsk001zpjhosnjyq3eq` | **hayır**: Peek beklenir, E4'e kadar (DESIGN.md:369, :392) |
| Görev kaydı (adres) | dogrudan | 1280 | Ar.Gör | RecordContainer mode="page" (record-container.tsx) | 0 | 966 | yok | `/tasks/demo-task-demo-exam-1-0` | **hayır**: Peek beklenir, E4'e kadar (DESIGN.md:369, :392) |
| Görev kaydı (adres) | dogrudan | 1440 | Temsilci | RecordContainer mode="page" (record-container.tsx) | 0 | 1126 | yok | `/tasks/cmx4d3vsk001zpjhosnjyq3eq` | **hayır**: Peek beklenir, E4'e kadar (DESIGN.md:369, :392) |
| Görev kaydı (adres) | dogrudan | 1440 | Ar.Gör | RecordContainer mode="page" (record-container.tsx) | 0 | 1126 | yok | `/tasks/demo-task-demo-exam-1-0` | **hayır**: Peek beklenir, E4'e kadar (DESIGN.md:369, :392) |
| Görevler | kayit | 390 | Temsilci | RecordContainer mode="page" (record-container.tsx) | 0 | 350 | yok | `/tasks/cmx4d3vsk001zpjhosnjyq3eq` | evet |
| Görevler | ic-kayit | 390 | Temsilci | RecordContainer mode="page" (record-container.tsx) | 0 | 350 | yok | `/tasks/cmx4d3vsk001zpjhosnjyq3eq?acik=person:e2e-user-gmim` | evet |
| Görevler | kayit | 390 | Ar.Gör | RecordContainer mode="page" (record-container.tsx) | 0 | 350 | yok | `/tasks/demo-task-demo-exam-1-0` | evet |
| Görevler | kayit | 1280 | Temsilci | RecordContainer mode="page" (record-container.tsx) | 0 | 966 | yok | `/tasks/cmx4d3vsk001zpjhosnjyq3eq` | **hayır**: Peek beklenir, E4'e kadar (DESIGN.md:369, :392) |
| Görevler | ic-kayit | 1280 | Temsilci | RecordContainer mode="page" (record-container.tsx) | 0 | 966 | yok | `/tasks/cmx4d3vsk001zpjhosnjyq3eq?acik=person:e2e-user-gmim` | **hayır**: Peek beklenir, E4'e kadar (DESIGN.md:369, :392) |
| Görevler | kayit | 1280 | Ar.Gör | RecordContainer mode="page" (record-container.tsx) | 0 | 966 | yok | `/tasks/demo-task-demo-exam-1-0` | **hayır**: Peek beklenir, E4'e kadar (DESIGN.md:369, :392) |
| Görevler | kayit | 1440 | Temsilci | RecordContainer mode="page" (record-container.tsx) | 0 | 1126 | yok | `/tasks/cmx4d3vsk001zpjhosnjyq3eq` | **hayır**: Peek beklenir, E4'e kadar (DESIGN.md:369, :392) |
| Görevler | ic-kayit | 1440 | Temsilci | RecordContainer mode="page" (record-container.tsx) | 0 | 1126 | yok | `/tasks/cmx4d3vsk001zpjhosnjyq3eq?acik=person:e2e-user-gmim` | **hayır**: Peek beklenir, E4'e kadar (DESIGN.md:369, :392) |
| Görevler | kayit | 1440 | Ar.Gör | RecordContainer mode="page" (record-container.tsx) | 0 | 1126 | yok | `/tasks/demo-task-demo-exam-1-0` | **hayır**: Peek beklenir, E4'e kadar (DESIGN.md:369, :392) |
| Onaylar | kayit | 390 | Temsilci | RecordContainer mode="page" (record-container.tsx) | 0 | 350 | yok | `/management/approvals?kayit=task:demo-task-demo-gmim-1-3` | evet |
| Onaylar | ic-kayit | 390 | Temsilci | RecordContainer mode="page" (record-container.tsx) | 0 | 350 | yok | `/management/approvals?kayit=task:demo-task-demo-gmim-1-3&acik=person:demo-gmim-1` | evet |
| Onaylar | kayit | 1280 | Temsilci | QueueLayout (src/components/design-system/queue-layout.tsx) | 400 | 630 | border-right 1px surface-selected|hairline | `/management/approvals?kayit=task:demo-task-demo-gmim-2-2` | evet |
| Onaylar | ic-kayit | 1280 | Temsilci | QueueLayout (src/components/design-system/queue-layout.tsx) | 400 | 630 | border-right 1px surface-selected|hairline | `/management/approvals?kayit=task:demo-task-demo-gmim-2-2&acik=person:demo-gmim-2` | evet |
| Onaylar | kayit | 1440 | Temsilci | QueueLayout (src/components/design-system/queue-layout.tsx) | 400 | 790 | border-right 1px surface-selected|hairline | `/management/approvals?kayit=task:demo-task-demo-gmim-2-2` | evet |
| Onaylar | ic-kayit | 1440 | Temsilci | QueueLayout (src/components/design-system/queue-layout.tsx) | 400 | 790 | border-right 1px surface-selected|hairline | `/management/approvals?kayit=task:demo-task-demo-gmim-2-2&acik=person:demo-gmim-2` | evet |
| Personel | kayit | 390 | Temsilci | RecordContainer mode="page" (record-container.tsx) | 0 | 350 | yok | `/people/demo-gmim-1` | evet |
| Personel | ic-kayit | 390 | Temsilci | RecordContainer mode="page" (record-container.tsx) | 0 | 350 | yok | `/people/demo-gmim-1?acik=task:demo-task-demo-exam-1-1` | evet |
| Personel | kayit | 1280 | Temsilci | QueueLayout (src/components/design-system/queue-layout.tsx) | 400 | 630 | border-right 1px surface-selected|hairline | `/people/demo-gmim-6` | evet |
| Personel | ic-kayit | 1280 | Temsilci | QueueLayout (src/components/design-system/queue-layout.tsx) | 400 | 630 | border-right 1px surface-selected|hairline | `/people/demo-gmim-6?acik=task:demo-task-demo-exam-3-1` | evet |
| Personel | kayit | 1440 | Temsilci | QueueLayout (src/components/design-system/queue-layout.tsx) | 400 | 790 | border-right 1px surface-selected|hairline | `/people/demo-gmim-6` | evet |
| Personel | ic-kayit | 1440 | Temsilci | QueueLayout (src/components/design-system/queue-layout.tsx) | 400 | 790 | border-right 1px surface-selected|hairline | `/people/demo-gmim-6?acik=task:demo-task-demo-exam-3-1` | evet |
| Görevlendirme sırası | kayit | 390 | Temsilci | RecordContainer mode="page" (record-container.tsx) | 0 | 350 | yok | `/points?acik=person:demo-gmim-8` | evet |
| Görevlendirme sırası | ic-kayit | 390 | Temsilci | RecordContainer mode="page" (record-container.tsx) | 0 | 350 | yok | `/people/demo-gmim-8` | evet |
| Görevlendirme sırası | kayit | 390 | Ar.Gör | RecordContainer mode="page" (record-container.tsx) | 0 | 350 | yok | `/points?acik=person:demo-gmim-8` | evet |
| Görevlendirme sırası | ic-kayit | 390 | Ar.Gör | RecordContainer mode="page" (record-container.tsx) | 0 | 350 | yok | `/points?acik=person:demo-gmim-8` | evet |
| Görevlendirme sırası | kayit | 1280 | Temsilci | RecordNavigation yan-kap + RecordContainer mode="side" (src/components/entity/record-navigation.tsx, record-container.tsx) | 514 | 452 | border-left 1px surface-selected|hairline + gap 32px | `/points?acik=person:demo-gmim-8` | **hayır**: kişi kaydı sayfa geçişiyle açılır (DESIGN.md:390, :433); yan kap DESIGN.md'de yok |
| Görevlendirme sırası | ic-kayit | 1280 | Temsilci | QueueLayout (src/components/design-system/queue-layout.tsx) | 400 | 630 | border-right 1px surface-selected|hairline | `/people/demo-gmim-8` | evet |
| Görevlendirme sırası | kayit | 1280 | Ar.Gör | RecordNavigation yan-kap + RecordContainer mode="side" (src/components/entity/record-navigation.tsx, record-container.tsx) | 514 | 452 | border-left 1px surface-selected|hairline + gap 32px | `/points?acik=person:demo-gmim-8` | **hayır**: kişi kaydı sayfa geçişiyle açılır (DESIGN.md:390, :433); yan kap DESIGN.md'de yok |
| Görevlendirme sırası | ic-kayit | 1280 | Ar.Gör | RecordNavigation yan-kap + RecordContainer mode="side" (src/components/entity/record-navigation.tsx, record-container.tsx) | 514 | 452 | border-left 1px surface-selected|hairline + gap 32px | `/points?acik=person:demo-gmim-8` | **hayır**: kişi kaydı sayfa geçişiyle açılır (DESIGN.md:390, :433); yan kap DESIGN.md'de yok |
| Görevlendirme sırası | kayit | 1440 | Temsilci | RecordNavigation yan-kap + RecordContainer mode="side" (src/components/entity/record-navigation.tsx, record-container.tsx) | 674 | 452 | border-left 1px surface-selected|hairline + gap 32px | `/points?acik=person:demo-gmim-8` | **hayır**: kişi kaydı sayfa geçişiyle açılır (DESIGN.md:390, :433); yan kap DESIGN.md'de yok |
| Görevlendirme sırası | ic-kayit | 1440 | Temsilci | QueueLayout (src/components/design-system/queue-layout.tsx) | 400 | 790 | border-right 1px surface-selected|hairline | `/people/demo-gmim-8` | evet |
| Görevlendirme sırası | kayit | 1440 | Ar.Gör | RecordNavigation yan-kap + RecordContainer mode="side" (src/components/entity/record-navigation.tsx, record-container.tsx) | 674 | 452 | border-left 1px surface-selected|hairline + gap 32px | `/points?acik=person:demo-gmim-8` | **hayır**: kişi kaydı sayfa geçişiyle açılır (DESIGN.md:390, :433); yan kap DESIGN.md'de yok |
| Görevlendirme sırası | ic-kayit | 1440 | Ar.Gör | RecordNavigation yan-kap + RecordContainer mode="side" (src/components/entity/record-navigation.tsx, record-container.tsx) | 674 | 452 | border-left 1px surface-selected|hairline + gap 32px | `/points?acik=person:demo-gmim-8` | **hayır**: kişi kaydı sayfa geçişiyle açılır (DESIGN.md:390, :433); yan kap DESIGN.md'de yok |
| Takvim | kart | 390 | Temsilci | RecordContainer mode="sheet" | - | 390 | - | `/calendar` | evet |
| Takvim | kart | 390 | Ar.Gör | RecordContainer mode="sheet" | - | 390 | - | `/calendar` | evet |
| Takvim | kart | 1280 | Temsilci | event-card (src/features/calendar/components/event-card.tsx) | 968 | 360 | gölge var; takvimin üstüne biner | `/calendar` | **hayır**: Peek beklenir, E4'e kadar (DESIGN.md:369, :392) |
| Takvim | kayit | 1280 | Temsilci | RecordContainer mode="panel" (record-container.tsx) | 968 | 420 | gölge var; liste daralmaz (üstüne biner) | `/calendar?acik=task:cmx469ryg002lmvnc5i6sr307` | evet |
| Takvim | ic-kayit | 1280 | Temsilci | RecordContainer mode="panel" (record-container.tsx) | 968 | 420 | gölge var; liste daralmaz (üstüne biner) | `/calendar?acik=person:e2e-user-gmim` | evet |
| Takvim | kart | 1280 | Ar.Gör | event-card (src/features/calendar/components/event-card.tsx) | 968 | 360 | gölge var; takvimin üstüne biner | `/calendar` | **hayır**: Peek beklenir, E4'e kadar (DESIGN.md:369, :392) |
| Takvim | kayit | 1280 | Ar.Gör | RecordContainer mode="panel" (record-container.tsx) | 968 | 420 | gölge var; liste daralmaz (üstüne biner) | `/calendar?acik=task:cmx469ryg002lmvnc5i6sr307` | evet |
| Takvim | ic-kayit | 1280 | Ar.Gör | RecordContainer mode="panel" (record-container.tsx) | 968 | 420 | gölge var; liste daralmaz (üstüne biner) | `/calendar?acik=person:e2e-admin-gmim` | evet |
| Takvim | kart | 1440 | Temsilci | event-card (src/features/calendar/components/event-card.tsx) | 1128 | 360 | gölge var; takvimin üstüne biner | `/calendar` | **hayır**: Peek beklenir, E4'e kadar (DESIGN.md:369, :392) |
| Takvim | kayit | 1440 | Temsilci | RecordContainer mode="panel" (record-container.tsx) | 1128 | 420 | gölge var; liste daralmaz (üstüne biner) | `/calendar?acik=task:cmx469ryg002lmvnc5i6sr307` | evet |
| Takvim | ic-kayit | 1440 | Temsilci | RecordContainer mode="panel" (record-container.tsx) | 1128 | 420 | gölge var; liste daralmaz (üstüne biner) | `/calendar?acik=person:e2e-user-gmim` | evet |
| Takvim | kart | 1440 | Ar.Gör | event-card (src/features/calendar/components/event-card.tsx) | 1128 | 360 | gölge var; takvimin üstüne biner | `/calendar` | **hayır**: Peek beklenir, E4'e kadar (DESIGN.md:369, :392) |
| Takvim | kayit | 1440 | Ar.Gör | RecordContainer mode="panel" (record-container.tsx) | 1128 | 420 | gölge var; liste daralmaz (üstüne biner) | `/calendar?acik=task:cmx469ryg002lmvnc5i6sr307` | evet |
| Takvim | ic-kayit | 1440 | Ar.Gör | RecordContainer mode="panel" (record-container.tsx) | 1128 | 420 | gölge var; liste daralmaz (üstüne biner) | `/calendar?acik=person:e2e-admin-gmim` | evet |

**Farklı uygulama: 6** · örnek: 74 · DESIGN.md'ye uymayan: 20

- `RecordContainer page: tam sayfa` — 30 örnek (Duyuru kaydı (adres), Duyurular, Gelen kutusu, Görev kaydı (adres), Görevler, Onaylar, Personel, Görevlendirme sırası) · örnek görüntü: `local-artifacts/olcum/envanter/2026-12-06/ekran/yerlesim-duyuru-sayfasi-dogrudan-admin-390.png`
- `RecordContainer panel: 420 yüzen, liste daralmaz, gölge` — 22 örnek (Duyuru kaydı (adres), Duyurular, Gelen kutusu, Takvim) · örnek görüntü: `local-artifacts/olcum/envanter/2026-12-06/ekran/yerlesim-duyuru-sayfasi-dogrudan-admin-1280.png`
- `QueueLayout: liste 400 | kayıt kalan, kıl çizgi` — 10 örnek (Onaylar, Personel, Görevlendirme sırası) · örnek görüntü: `local-artifacts/olcum/envanter/2026-12-06/ekran/yerlesim-onaylar-kayit-admin-1280.png`
- `RecordContainer side: liste daralır (1fr) | kayıt 420+32 boşluk, kıl çizgi` — 6 örnek (Görevlendirme sırası) · örnek görüntü: `local-artifacts/olcum/envanter/2026-12-06/ekran/yerlesim-sira-kayit-admin-1280.png`
- `alttan sayfa (sheet)` — 2 örnek (Takvim) · örnek görüntü: `local-artifacts/olcum/envanter/2026-12-06/ekran/yerlesim-takvim-kart-admin-390.png`
- `EventCard: açılır kart, takvimin üstünde` — 4 örnek (Takvim) · örnek görüntü: `local-artifacts/olcum/envanter/2026-12-06/ekran/yerlesim-takvim-kart-admin-1280.png`

### 2. Liste satırı

| Ekran | Durum | Genişlik | Rol | Parça | Yükseklik | Dolgu üst/alt | Görsel satır | Başlık | Meta | Değer/yan/seçim | Uyuyor mu |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Duyurular | kayit | 1280 | Temsilci | Row (row.tsx) | 44 | 0px/0px | 1 | 13/500 ink | 13/450 ink-muted, aynı satır | - | evet |
| Duyurular | kayit | 1280 | Ar.Gör | Row (row.tsx) | 44 | 0px/0px | 1 | 13/500 ink | 13/450 ink-muted, aynı satır | - | evet |
| Duyurular | kayit | 1440 | Temsilci | Row (row.tsx) | 44 | 0px/0px | 1 | 13/500 ink | 13/450 ink-muted, aynı satır | - | evet |
| Duyurular | kayit | 1440 | Ar.Gör | Row (row.tsx) | 44 | 0px/0px | 1 | 13/500 ink | 13/450 ink-muted, aynı satır | - | evet |
| Duyurular | liste | 390 | Temsilci | Row (row.tsx) | 75 | 14px/14px | 2 | 16/500 ink | 14/450 ink-muted, alt satır | - | evet |
| Duyurular | liste | 390 | Ar.Gör | Row (row.tsx) | 75 | 14px/14px | 2 | 16/500 ink | 14/450 ink-muted, alt satır | - | evet |
| Gelen kutusu | kayit | 1280 | Temsilci | Row (row.tsx) | 44 | 0px/0px | 1 | 13/500 ink | 13/450 ink-muted, aynı satır | değer | evet |
| Gelen kutusu | kayit | 1280 | Ar.Gör | Row (row.tsx) | 44 | 0px/0px | 1 | 13/500 ink | 13/450 ink-muted, aynı satır | değer | evet |
| Gelen kutusu | kayit | 1440 | Temsilci | Row (row.tsx) | 44 | 0px/0px | 1 | 13/500 ink | 13/450 ink-muted, aynı satır | değer | evet |
| Gelen kutusu | kayit | 1440 | Ar.Gör | Row (row.tsx) | 44 | 0px/0px | 1 | 13/500 ink | 13/450 ink-muted, aynı satır | değer | evet |
| Gelen kutusu | liste | 390 | Temsilci | Row (row.tsx) | 75 | 14px/14px | 2 | 16/500 ink | 14/450 ink-muted, alt satır | değer | evet |
| Gelen kutusu | liste | 390 | Ar.Gör | Row (row.tsx) | 75 | 14px/14px | 2 | 16/500 ink | 14/450 ink-muted, alt satır | değer | evet |
| Görevler | liste | 390 | Temsilci | Row (row.tsx) | 97 | 14px/14px | 2 | 16/500 ink | 14/450 ink-muted, alt satır | değer | evet |
| Görevler | liste | 390 | Ar.Gör | Row (row.tsx) | 97 | 14px/14px | 2 | 16/500 ink | 14/450 ink-muted, alt satır | değer | evet |
| Görevler | liste | 1280 | Temsilci | Row (row.tsx) | 44 | 0px/0px | 1 | 13/500 ink | 13/450 ink-muted, aynı satır | değer | evet |
| Görevler | liste | 1280 | Ar.Gör | Row (row.tsx) | 44 | 0px/0px | 1 | 13/500 ink | 13/450 ink-muted, aynı satır | değer | evet |
| Görevler | liste | 1440 | Temsilci | Row (row.tsx) | 44 | 0px/0px | 1 | 13/500 ink | 13/450 ink-muted, aynı satır | değer | evet |
| Görevler | liste | 1440 | Ar.Gör | Row (row.tsx) | 44 | 0px/0px | 1 | 13/500 ink | 13/450 ink-muted, aynı satır | değer | evet |
| Onaylar | kayit | 390 | Temsilci | Row (row.tsx) | 75 | 14px/14px | 2 | 16/500 ink | 14/450 ink-muted, alt satır | değer | evet |
| Onaylar | kayit | 1280 | Temsilci | Row (row.tsx) | 61 | 10px/10px | 2 | 13/500 ink | 13/450 ink-muted, alt satır | yan, seçim kutusu | **hayır**: yükseklik 61 (40/44, DESIGN.md:288, :292); masaüstünde iki satır (DESIGN.md:288) |
| Onaylar | kayit | 1440 | Temsilci | Row (row.tsx) | 61 | 10px/10px | 2 | 13/500 ink | 13/450 ink-muted, alt satır | yan, seçim kutusu | **hayır**: yükseklik 61 (40/44, DESIGN.md:288, :292); masaüstünde iki satır (DESIGN.md:288) |
| Onaylar | liste | 390 | Temsilci | Row (row.tsx) | 75 | 14px/14px | 2 | 16/500 ink | 14/450 ink-muted, alt satır | yan, seçim kutusu | evet |
| Personel | kayit | 390 | Temsilci | Row (row.tsx) | 97 | 14px/14px | 2 | 16/500 ink | 14/450 ink-muted, alt satır | değer | evet |
| Personel | kayit | 1280 | Temsilci | Row (row.tsx) | 61 | 10px/10px | 2 | 13/500 ink | 13/450 ink-muted, alt satır | yan | **hayır**: yükseklik 61 (40/44, DESIGN.md:288, :292); masaüstünde iki satır (DESIGN.md:288) |
| Personel | kayit | 1440 | Temsilci | Row (row.tsx) | 61 | 10px/10px | 2 | 13/500 ink | 13/450 ink-muted, alt satır | yan | **hayır**: yükseklik 61 (40/44, DESIGN.md:288, :292); masaüstünde iki satır (DESIGN.md:288) |
| Personel | liste | 390 | Temsilci | Row (row.tsx) | 75 | 14px/14px | 2 | 16/500 ink | 14/450 ink-muted, alt satır | yan | evet |
| Görevlendirme sırası | kayit | 390 | Temsilci | Row (row.tsx) | 99 | 14px/14px | 2 | 16/500 ink | 14/450 ink-muted, alt satır | değer | evet |
| Görevlendirme sırası | kayit | 1280 | Temsilci | PointRow (point-row.tsx) | 61 | 10px/10px | 2 | 13/500 ink | 16/400 ink, alt satır | değer | **hayır**: yükseklik 61 (40/44, DESIGN.md:288, :292) |
| Görevlendirme sırası | kayit | 1280 | Ar.Gör | PointRow (point-row.tsx) | 61 | 10px/10px | 2 | 13/500 ink | 16/400 ink, alt satır | değer | **hayır**: yükseklik 61 (40/44, DESIGN.md:288, :292) |
| Görevlendirme sırası | kayit | 1440 | Temsilci | PointRow (point-row.tsx) | 39 | 10px/10px | 1 | 13/500 ink | 16/400 ink, alt satır | değer | **hayır**: yükseklik 39 (40/44, DESIGN.md:288, :292) |
| Görevlendirme sırası | kayit | 1440 | Ar.Gör | PointRow (point-row.tsx) | 39 | 10px/10px | 1 | 13/500 ink | 16/400 ink, alt satır | değer | **hayır**: yükseklik 39 (40/44, DESIGN.md:288, :292) |
| Görevlendirme sırası | liste | 390 | Temsilci | PointRow (point-row.tsx) | 75 | 14px/14px | 2 | 16/500 ink | 16/400 ink, alt satır | değer | evet |
| Görevlendirme sırası | liste | 390 | Ar.Gör | PointRow (point-row.tsx) | 75 | 14px/14px | 2 | 16/500 ink | 16/400 ink, alt satır | değer | evet |
| Görevlendirme sırası | liste | 1280 | Temsilci | PointRow (point-row.tsx) | 39 | 10px/10px | 1 | 13/500 ink | 16/400 ink, alt satır | değer | **hayır**: yükseklik 39 (40/44, DESIGN.md:288, :292) |
| Görevlendirme sırası | liste | 1280 | Ar.Gör | PointRow (point-row.tsx) | 39 | 10px/10px | 1 | 13/500 ink | 16/400 ink, alt satır | değer | **hayır**: yükseklik 39 (40/44, DESIGN.md:288, :292) |
| Görevlendirme sırası | liste | 1440 | Temsilci | PointRow (point-row.tsx) | 39 | 10px/10px | 1 | 13/500 ink | 16/400 ink, alt satır | değer | **hayır**: yükseklik 39 (40/44, DESIGN.md:288, :292) |
| Görevlendirme sırası | liste | 1440 | Ar.Gör | PointRow (point-row.tsx) | 39 | 10px/10px | 1 | 13/500 ink | 16/400 ink, alt satır | değer | **hayır**: yükseklik 39 (40/44, DESIGN.md:288, :292) |

**Farklı uygulama: 8** · örnek: 37 · DESIGN.md'ye uymayan: 12

- `masaüstü · Row · 44 px · dolgu 0px/0px · 1 satır · başlık 13/500` — 12 örnek (Duyurular, Gelen kutusu, Görevler) · örnek görüntü: `local-artifacts/olcum/envanter/2026-12-06/ekran/satir-duyurular-kayit-admin-1280.png`
- `telefon · Row · 75 px · dolgu 14px/14px · 2 satır · başlık 16/500` — 7 örnek (Duyurular, Gelen kutusu, Onaylar, Personel) · örnek görüntü: `local-artifacts/olcum/envanter/2026-12-06/ekran/satir-duyurular-liste-admin-390.png`
- `telefon · Row · 97 px · dolgu 14px/14px · 2 satır · başlık 16/500` — 3 örnek (Görevler, Personel) · örnek görüntü: `local-artifacts/olcum/envanter/2026-12-06/ekran/satir-gorevler-liste-admin-390.png`
- `masaüstü · Row · 61 px · dolgu 10px/10px · 2 satır · başlık 13/500` — 4 örnek (Onaylar, Personel) · örnek görüntü: `local-artifacts/olcum/envanter/2026-12-06/ekran/satir-onaylar-kayit-admin-1280.png`
- `telefon · Row · 99 px · dolgu 14px/14px · 2 satır · başlık 16/500` — 1 örnek (Görevlendirme sırası) · örnek görüntü: `local-artifacts/olcum/envanter/2026-12-06/ekran/satir-sira-kayit-admin-390.png`
- `masaüstü · PointRow · 61 px · dolgu 10px/10px · 2 satır · başlık 13/500` — 2 örnek (Görevlendirme sırası) · örnek görüntü: `local-artifacts/olcum/envanter/2026-12-06/ekran/satir-sira-kayit-admin-1280.png`
- `masaüstü · PointRow · 39 px · dolgu 10px/10px · 1 satır · başlık 13/500` — 6 örnek (Görevlendirme sırası) · örnek görüntü: `local-artifacts/olcum/envanter/2026-12-06/ekran/satir-sira-kayit-admin-1440.png`
- `telefon · PointRow · 75 px · dolgu 14px/14px · 2 satır · başlık 16/500` — 2 örnek (Görevlendirme sırası) · örnek görüntü: `local-artifacts/olcum/envanter/2026-12-06/ekran/satir-sira-liste-admin-390.png`

### 3a. Üzerine gelme zemini

| Ekran | Durum | Genişlik | Rol | Zemini taşıyan | Token | Köşe | Zemin px / satır px | Oran | Sol taşma / sağ eksik | Uyuyor mu |
|---|---|---|---|---|---|---|---|---|---|---|
| Duyurular | liste | 1280 | Temsilci | a | surface-hover | 8px | 990 / 966 | 1.02 | 12 / -12 | evet |
| Duyurular | liste | 1280 | Ar.Gör | a | surface-hover | 8px | 990 / 966 | 1.02 | 12 / -12 | evet |
| Duyurular | liste | 1440 | Temsilci | a | surface-hover | 8px | 1150 / 1126 | 1.02 | 12 / -12 | evet |
| Duyurular | liste | 1440 | Ar.Gör | a | surface-hover | 8px | 1150 / 1126 | 1.02 | 12 / -12 | evet |
| Gelen kutusu | liste | 1280 | Temsilci | a | surface-hover | 8px | 990 / 966 | 1.02 | 12 / -12 | evet |
| Gelen kutusu | liste | 1280 | Ar.Gör | a | surface-hover | 8px | 990 / 966 | 1.02 | 12 / -12 | evet |
| Gelen kutusu | liste | 1440 | Temsilci | a | surface-hover | 8px | 1150 / 1126 | 1.02 | 12 / -12 | evet |
| Gelen kutusu | liste | 1440 | Ar.Gör | a | surface-hover | 8px | 1150 / 1126 | 1.02 | 12 / -12 | evet |
| Görevler | liste | 1280 | Temsilci | a | surface-hover | 8px | 990 / 966 | 1.02 | 12 / -12 | evet |
| Görevler | liste | 1280 | Ar.Gör | a | surface-hover | 8px | 990 / 966 | 1.02 | 12 / -12 | evet |
| Görevler | liste | 1440 | Temsilci | a | surface-hover | 8px | 1150 / 1126 | 1.02 | 12 / -12 | evet |
| Görevler | liste | 1440 | Ar.Gör | a | surface-hover | 8px | 1150 / 1126 | 1.02 | 12 / -12 | evet |
| Onaylar | liste | 1280 | Temsilci | a | surface-hover | 8px | 238 / 351 | 0.68 | -24 / 89 | **hayır**: zemin satırın 68%'i (solda 24 px, sağda 89 px boş) |
| Onaylar | liste | 1440 | Temsilci | a | surface-hover | 8px | 238 / 351 | 0.68 | -24 / 89 | **hayır**: zemin satırın 68%'i (solda 24 px, sağda 89 px boş) |
| Personel | liste | 1280 | Temsilci | a | surface-hover | 8px | 327 / 351 | 0.93 | 12 / 36 | **hayır**: zemin satırın 93%'i (solda 0 px, sağda 36 px boş) |
| Personel | liste | 1440 | Temsilci | a | surface-hover | 8px | 327 / 351 | 0.93 | 12 / 36 | **hayır**: zemin satırın 93%'i (solda 0 px, sağda 36 px boş) |
| Görevlendirme sırası | liste | 1280 | Temsilci | a | surface-hover | 8px | 990 / 966 | 1.02 | 12 / -12 | evet |
| Görevlendirme sırası | kayit | 1280 | Temsilci | a | surface-hover | 8px | 538 / 514 | 1.05 | 12 / -12 | evet |
| Görevlendirme sırası | liste | 1280 | Ar.Gör | a | surface-hover | 8px | 990 / 966 | 1.02 | 12 / -12 | evet |
| Görevlendirme sırası | kayit | 1280 | Ar.Gör | a | surface-hover | 8px | 538 / 514 | 1.05 | 12 / -12 | evet |
| Görevlendirme sırası | liste | 1440 | Temsilci | a | surface-hover | 8px | 1150 / 1126 | 1.02 | 12 / -12 | evet |
| Görevlendirme sırası | kayit | 1440 | Temsilci | a | surface-hover | 8px | 698 / 674 | 1.04 | 12 / -12 | evet |
| Görevlendirme sırası | liste | 1440 | Ar.Gör | a | surface-hover | 8px | 1150 / 1126 | 1.02 | 12 / -12 | evet |
| Görevlendirme sırası | kayit | 1440 | Ar.Gör | a | surface-hover | 8px | 698 / 674 | 1.04 | 12 / -12 | evet |

**Farklı uygulama: 3** · örnek: 24 · DESIGN.md'ye uymayan: 4

- `a oran ≥1 (−12/+12 taşma) köşe 8px` — 20 örnek (Duyurular, Gelen kutusu, Görevler, Görevlendirme sırası) · örnek görüntü: `local-artifacts/olcum/envanter/2026-12-06/ekran/hover-duyurular-liste-admin-1280.png`
- `a oran 0.68 köşe 8px` — 2 örnek (Onaylar) · örnek görüntü: `local-artifacts/olcum/envanter/2026-12-06/ekran/hover-onaylar-liste-admin-1280.png`
- `a oran 0.93 köşe 8px` — 2 örnek (Personel) · örnek görüntü: `local-artifacts/olcum/envanter/2026-12-06/ekran/hover-personel-liste-admin-1280.png`

### 3b. Seçili satır zemini

| Ekran | Durum | Genişlik | Rol | Zemini taşıyan | Token | Köşe | Zemin px / satır px | Oran | Sol taşma / sağ eksik | Uyuyor mu |
|---|---|---|---|---|---|---|---|---|---|---|
| Onaylar | liste | 1280 | Temsilci | div[slot=line-box] | surface-selected|hairline | 8px | 375 / 351 | 1.07 | 12 / -12 | evet |
| Onaylar | liste | 1440 | Temsilci | div[slot=line-box] | surface-selected|hairline | 8px | 375 / 351 | 1.07 | 12 / -12 | evet |
| Personel | liste | 1280 | Temsilci | div[slot=line-box] | surface-selected|hairline | 8px | 375 / 351 | 1.07 | 12 / -12 | evet |
| Personel | liste | 1440 | Temsilci | div[slot=line-box] | surface-selected|hairline | 8px | 375 / 351 | 1.07 | 12 / -12 | evet |
| Görevlendirme sırası | kayit | 1280 | Temsilci | a | surface-selected|hairline | 8px | 538 / 514 | 1.05 | 12 / -12 | evet |
| Görevlendirme sırası | ic-kayit | 1280 | Temsilci | div[slot=line-box] | surface-selected|hairline | 8px | 375 / 351 | 1.07 | 12 / -12 | evet |
| Görevlendirme sırası | kayit | 1280 | Ar.Gör | a | surface-selected|hairline | 8px | 538 / 514 | 1.05 | 12 / -12 | evet |
| Görevlendirme sırası | kayit | 1440 | Temsilci | a | surface-selected|hairline | 8px | 698 / 674 | 1.04 | 12 / -12 | evet |
| Görevlendirme sırası | ic-kayit | 1440 | Temsilci | div[slot=line-box] | surface-selected|hairline | 8px | 375 / 351 | 1.07 | 12 / -12 | evet |
| Görevlendirme sırası | kayit | 1440 | Ar.Gör | a | surface-selected|hairline | 8px | 698 / 674 | 1.04 | 12 / -12 | evet |

**Farklı uygulama: 2** · örnek: 10 · DESIGN.md'ye uymayan: 0

- `div[slot=line-box] oran ≥1 köşe 8px` — 6 örnek (Onaylar, Personel, Görevlendirme sırası) · örnek görüntü: `local-artifacts/olcum/envanter/2026-12-06/ekran/secili-onaylar-liste-admin-1280.png`
- `a oran ≥1 köşe 8px` — 4 örnek (Görevlendirme sırası) · örnek görüntü: `local-artifacts/olcum/envanter/2026-12-06/ekran/secili-sira-kayit-admin-1280.png`

### 4. Geri bağlantısı ve kayıt başı

| Ekran | Durum | Genişlik | Rol | Metin | Yer | Başlığa göre | İkon − başlık x | İçerik kenarından | Yazı | Uyuyor mu |
|---|---|---|---|---|---|---|---|---|---|---|
| Duyuru kaydı (adres) | dogrudan | 390 | Temsilci | ‹ Duyurular | telefon üst çubuğu | başlığın üstünde | 52 | 52 | 16/500 accent-gmim-ink | evet |
| Duyuru kaydı (adres) | dogrudan | 390 | Ar.Gör | ‹ Duyurular | telefon üst çubuğu | başlığın üstünde | 52 | 52 | 16/500 accent-gmim-ink | evet |
| Duyurular | kayit | 390 | Temsilci | ‹ Duyurular | telefon üst çubuğu | başlığın üstünde | 52 | 52 | 16/500 accent-gmim-ink | evet |
| Duyurular | kayit | 390 | Ar.Gör | ‹ Duyurular | telefon üst çubuğu | başlığın üstünde | 52 | 52 | 16/500 accent-gmim-ink | evet |
| Gelen kutusu | ic-kayit | 390 | Temsilci | ‹ GMI 211 Termodinamik I | telefon üst çubuğu | başlığın üstünde | 52 | 52 | 16/500 accent-gmim-ink | evet |
| Gelen kutusu | ic-kayit | 1280 | Temsilci | ‹ GMI 211 Termodinamik I | Peek başı (record-head) | başlığın üstünde | -4 | 593 | 13/500 accent-gmim-ink | evet |
| Gelen kutusu | ic-kayit | 1440 | Temsilci | ‹ GMI 211 Termodinamik I | Peek başı (record-head) | başlığın üstünde | -4 | 753 | 13/500 accent-gmim-ink | evet |
| Gelen kutusu | kayit | 390 | Temsilci | ‹ Gelen kutusu | telefon üst çubuğu | başlığın üstünde | 52 | 52 | 16/500 accent-gmim-ink | evet |
| Gelen kutusu | kayit | 390 | Ar.Gör | ‹ Gelen kutusu | telefon üst çubuğu | başlığın üstünde | 52 | 52 | 16/500 accent-gmim-ink | evet |
| Görev kaydı (adres) | dogrudan | 390 | Temsilci | ‹ Görevler | telefon üst çubuğu | başlığın üstünde | 52 | 52 | 16/500 accent-gmim-ink | evet |
| Görev kaydı (adres) | dogrudan | 390 | Ar.Gör | ‹ Görevler | telefon üst çubuğu | başlığın üstünde | 52 | 52 | 16/500 accent-gmim-ink | evet |
| Görev kaydı (adres) | dogrudan | 1280 | Temsilci | ‹ Görevler | kayıt sayfası başı (record-head) | başlığın üstünde | -4 | -3 | 13/500 accent-gmim-ink | evet |
| Görev kaydı (adres) | dogrudan | 1280 | Ar.Gör | ‹ Görevler | kayıt sayfası başı (record-head) | başlığın üstünde | -4 | -3 | 13/500 accent-gmim-ink | evet |
| Görev kaydı (adres) | dogrudan | 1440 | Temsilci | ‹ Görevler | kayıt sayfası başı (record-head) | başlığın üstünde | -4 | -3 | 13/500 accent-gmim-ink | evet |
| Görev kaydı (adres) | dogrudan | 1440 | Ar.Gör | ‹ Görevler | kayıt sayfası başı (record-head) | başlığın üstünde | -4 | -3 | 13/500 accent-gmim-ink | evet |
| Görevler | ic-kayit | 390 | Temsilci | ‹ H1 Onaylar ekranı satırı 1796109307323 | telefon üst çubuğu | başlığın üstünde | 52 | 52 | 16/500 accent-gmim-ink | evet |
| Görevler | ic-kayit | 1280 | Temsilci | ‹ H1 Onaylar ekranı satırı 1796109307323 | kayıt sayfası başı (record-head) | başlığın üstünde | -4 | -3 | 13/500 accent-gmim-ink | evet |
| Görevler | ic-kayit | 1440 | Temsilci | ‹ H1 Onaylar ekranı satırı 1796109307323 | kayıt sayfası başı (record-head) | başlığın üstünde | -4 | -3 | 13/500 accent-gmim-ink | evet |
| Görevler | kayit | 390 | Temsilci | ‹ Görevler | telefon üst çubuğu | başlığın üstünde | 52 | 52 | 16/500 accent-gmim-ink | evet |
| Görevler | kayit | 390 | Ar.Gör | ‹ Görevler | telefon üst çubuğu | başlığın üstünde | 52 | 52 | 16/500 accent-gmim-ink | evet |
| Görevler | kayit | 1280 | Temsilci | ‹ Görevler | kayıt sayfası başı (record-head) | başlığın üstünde | -4 | -3 | 13/500 accent-gmim-ink | evet |
| Görevler | kayit | 1280 | Ar.Gör | ‹ Görevler | kayıt sayfası başı (record-head) | başlığın üstünde | -4 | -3 | 13/500 accent-gmim-ink | evet |
| Görevler | kayit | 1440 | Temsilci | ‹ Görevler | kayıt sayfası başı (record-head) | başlığın üstünde | -4 | -3 | 13/500 accent-gmim-ink | evet |
| Görevler | kayit | 1440 | Ar.Gör | ‹ Görevler | kayıt sayfası başı (record-head) | başlığın üstünde | -4 | -3 | 13/500 accent-gmim-ink | evet |
| Hesap | liste | 390 | Temsilci | ‹ Gelen kutusu | sayfa başı (ScreenReturn, main içinde) | başlığın altında | -56 | -4 | 16/500 accent-gmim-ink | evet |
| Hesap | liste | 390 | Ar.Gör | ‹ Gelen kutusu | sayfa başı (ScreenReturn, main içinde) | başlığın altında | -56 | -4 | 16/500 accent-gmim-ink | evet |
| Hesap | liste | 1280 | Temsilci | ‹ Gelen kutusu | sayfa başı (ScreenReturn, main içinde) | başlığın üstünde | -4 | -3 | 13/500 accent-gmim-ink | evet |
| Hesap | liste | 1280 | Ar.Gör | ‹ Gelen kutusu | sayfa başı (ScreenReturn, main içinde) | başlığın üstünde | -4 | -3 | 13/500 accent-gmim-ink | evet |
| Hesap | liste | 1440 | Temsilci | ‹ Gelen kutusu | sayfa başı (ScreenReturn, main içinde) | başlığın üstünde | -4 | -3 | 13/500 accent-gmim-ink | evet |
| Hesap | liste | 1440 | Ar.Gör | ‹ Gelen kutusu | sayfa başı (ScreenReturn, main içinde) | başlığın üstünde | -4 | -3 | 13/500 accent-gmim-ink | evet |
| Onaylar | ic-kayit | 390 | Temsilci | ‹ Ayşe YILDIRIM'ın bildirimi | telefon üst çubuğu | başlığın üstünde | 52 | 52 | 16/500 accent-gmim-ink | evet |
| Onaylar | ic-kayit | 1280 | Temsilci | ‹ Mehmet KAPLAN'ın bildirimi | yığın başı (stack-head) | başlığın üstünde | -4 | 397 | 13/500 accent-gmim-ink | evet |
| Onaylar | ic-kayit | 1440 | Temsilci | ‹ Mehmet KAPLAN'ın bildirimi | yığın başı (stack-head) | başlığın üstünde | -4 | 397 | 13/500 accent-gmim-ink | evet |
| Onaylar | kayit | 390 | Temsilci | ‹ Onaylar | telefon üst çubuğu | başlığın üstünde | 52 | 52 | 16/500 accent-gmim-ink | evet |
| Personel | ic-kayit | 390 | Temsilci | ‹ Ayşe YILDIRIM | telefon üst çubuğu | başlık yok | - | 52 | 16/500 accent-gmim-ink | evet |
| Personel | ic-kayit | 1280 | Temsilci | ‹ Burak DEMİR | yığın başı (stack-head) | başlığın altında | 396 | 397 | 13/500 accent-gmim-ink | **hayır**: ikon başlıktan 396 px (tek sol kenar, DESIGN.md:395) |
| Personel | ic-kayit | 1440 | Temsilci | ‹ Burak DEMİR | yığın başı (stack-head) | başlığın üstünde | -4 | 397 | 13/500 accent-gmim-ink | evet |
| Personel | kayit | 390 | Temsilci | ‹ Personel | telefon üst çubuğu | başlığın üstünde | 52 | 52 | 16/500 accent-gmim-ink | evet |
| Görevlendirme sırası | ic-kayit | 390 | Temsilci | ‹ Emre AYDIN | telefon üst çubuğu | başlığın üstünde | 52 | 52 | 16/500 accent-gmim-ink | evet |
| Görevlendirme sırası | ic-kayit | 390 | Ar.Gör | ‹ Görevlendirme sırası | telefon üst çubuğu | başlığın üstünde | 52 | 52 | 16/500 accent-gmim-ink | evet |
| Görevlendirme sırası | ic-kayit | 1280 | Temsilci | ‹ Emre AYDIN | kuyruk kaydının üstü | başlığın üstünde | -4 | 397 | 13/500 accent-gmim-ink | evet |
| Görevlendirme sırası | ic-kayit | 1440 | Temsilci | ‹ Emre AYDIN | kuyruk kaydının üstü | başlığın üstünde | -4 | 397 | 13/500 accent-gmim-ink | evet |
| Görevlendirme sırası | kayit | 390 | Temsilci | ‹ Görevlendirme sırası | telefon üst çubuğu | başlığın üstünde | 52 | 52 | 16/500 accent-gmim-ink | evet |
| Görevlendirme sırası | kayit | 390 | Ar.Gör | ‹ Görevlendirme sırası | telefon üst çubuğu | başlığın üstünde | 52 | 52 | 16/500 accent-gmim-ink | evet |
| Takvim | ic-kayit | 1280 | Temsilci | ‹ E2E gelen görev 1796097824470 | Peek başı (record-head) | başlığın üstünde | -4 | 593 | 13/500 accent-gmim-ink | evet |
| Takvim | ic-kayit | 1280 | Ar.Gör | ‹ E2E gelen görev 1796097824470 | Peek başı (record-head) | başlığın üstünde | -4 | 593 | 13/500 accent-gmim-ink | evet |
| Takvim | ic-kayit | 1440 | Temsilci | ‹ E2E gelen görev 1796097824470 | Peek başı (record-head) | başlığın üstünde | -4 | 753 | 13/500 accent-gmim-ink | evet |
| Takvim | ic-kayit | 1440 | Ar.Gör | ‹ E2E gelen görev 1796097824470 | Peek başı (record-head) | başlığın üstünde | -4 | 753 | 13/500 accent-gmim-ink | evet |

**Farklı uygulama: 9** · örnek: 48 · DESIGN.md'ye uymayan: 1

- `telefon üst çubuğu · başlığın üstünde · 16/500 accent-gmim-ink` — 19 örnek (Duyuru kaydı (adres), Duyurular, Gelen kutusu, Görev kaydı (adres), Görevler, Onaylar, Personel, Görevlendirme sırası) · örnek görüntü: `local-artifacts/olcum/envanter/2026-12-06/ekran/-`
- `Peek başı (record-head) · başlığın üstünde · 13/500 accent-gmim-ink` — 6 örnek (Gelen kutusu, Takvim) · örnek görüntü: `local-artifacts/olcum/envanter/2026-12-06/ekran/geri-gelen-ic-kayit-admin-1280.png`
- `kayıt sayfası başı (record-head) · başlığın üstünde · 13/500 accent-gmim-ink` — 10 örnek (Görev kaydı (adres), Görevler) · örnek görüntü: `local-artifacts/olcum/envanter/2026-12-06/ekran/geri-gorev-sayfasi-dogrudan-admin-1280.png`
- `sayfa başı (ScreenReturn, main içinde) · başlığın altında · 16/500 accent-gmim-ink` — 2 örnek (Hesap) · örnek görüntü: `local-artifacts/olcum/envanter/2026-12-06/ekran/geri-hesap-liste-admin-390.png`
- `sayfa başı (ScreenReturn, main içinde) · başlığın üstünde · 13/500 accent-gmim-ink` — 4 örnek (Hesap) · örnek görüntü: `local-artifacts/olcum/envanter/2026-12-06/ekran/geri-hesap-liste-admin-1280.png`
- `yığın başı (stack-head) · başlığın üstünde · 13/500 accent-gmim-ink` — 3 örnek (Onaylar, Personel) · örnek görüntü: `local-artifacts/olcum/envanter/2026-12-06/ekran/geri-onaylar-ic-kayit-admin-1280.png`
- `telefon üst çubuğu · başlık yok · 16/500 accent-gmim-ink` — 1 örnek (Personel) · örnek görüntü: `local-artifacts/olcum/envanter/2026-12-06/ekran/-`
- `yığın başı (stack-head) · başlığın altında · 13/500 accent-gmim-ink` — 1 örnek (Personel) · örnek görüntü: `local-artifacts/olcum/envanter/2026-12-06/ekran/geri-personel-ic-kayit-admin-1280.png`
- `kuyruk kaydının üstü · başlığın üstünde · 13/500 accent-gmim-ink` — 2 örnek (Görevlendirme sırası) · örnek görüntü: `local-artifacts/olcum/envanter/2026-12-06/ekran/geri-sira-ic-kayit-admin-1280.png`

### 5. Bölüm etiketi ve bölüm başı eylemi

| Ekran | Durum | Genişlik | Rol | Etiket | Öğe | Yazı/renk | Alt boşluk | Eylem | Uyuyor mu |
|---|---|---|---|---|---|---|---|---|---|
| Duyuru kaydı (adres) | dogrudan | 390 | Temsilci | Yorumlar | h2 | 13/600 ink-muted | 8px | - | evet |
| Duyuru kaydı (adres) | dogrudan | 1280 | Temsilci | Önceki duyurular | h2 | 13/600 ink-muted | 8px | - | evet |
| Duyuru kaydı (adres) | dogrudan | 1280 | Temsilci | Yorumlar | h3 | 13/600 ink-muted | 8px | - | evet |
| Duyurular | liste | 390 | Temsilci | Önceki duyurular | h2 | 13/600 ink-muted | 8px | - | evet |
| Duyurular | liste | 1280 | Temsilci | Önceki duyurular | h2 | 13/600 ink-muted | 8px | - | evet |
| Duyurular | kayit | 1280 | Temsilci | Yorumlar | h3 | 13/600 ink-muted | 8px | - | evet |
| Gelen kutusu | liste | 390 | Temsilci | Son güncellemeler | h2 | 13/600 ink-muted | 8px | - | evet |
| Gelen kutusu | liste | 1280 | Temsilci | Son güncellemeler | h2 | 13/600 ink-muted | 8px | - | evet |
| Görevler | liste | 390 | Temsilci | Onay bekleyen | h2 | 13/600 ink-muted | 8px | - | evet |
| Görevler | liste | 1280 | Temsilci | Onay bekleyen | h2 | 13/600 ink-muted | 8px | - | evet |
| Hesap | liste | 390 | Temsilci | Görünüm | h2 | 13/600 ink-muted | 8px | - | evet |
| Hesap | liste | 1280 | Temsilci | Görünüm | h2 | 13/600 ink-muted | 8px | - | evet |
| Onaylar | liste | 390 | Temsilci | Daimi görev değişiklikleri | h2 | 13/600 ink-muted | 8px | - | evet |
| Onaylar | kayit | 390 | Temsilci | Ayşe YILDIRIM'ın son görevleri | h2 | 13/600 ink-muted | 0px | - | evet |
| Onaylar | liste | 1280 | Temsilci | Daimi görev değişiklikleri | h2 | 13/600 ink-muted | 8px | - | evet |
| Onaylar | liste | 1280 | Temsilci | Ayşe YILDIRIM'ın son görevleri | h2 | 13/600 ink-muted | 0px | Tümü (5) (etiket satırında sağda) | **hayır**: "Tümü (N)" etiket satırında; gezinme-modeli.md:49 "altında" der (DESIGN.md:396 yer belirtmez) |
| Personel | liste | 390 | Temsilci | Araştırma görevlileri ve temsilciler | h2 | 13/600 ink-muted | 8px | - | evet |
| Personel | kayit | 390 | Temsilci | Görevler (tüm kayıtlar) | h2 | 13/600 ink-muted | 0px | - | evet |
| Personel | liste | 1280 | Temsilci | Araştırma görevlileri ve temsilciler | h2 | 13/600 ink-muted | 8px | - | evet |
| Personel | liste | 1280 | Temsilci | Onaylı görevler (tüm kayıtlar) | h3 | 13/600 ink-muted | 8px | - | evet |
| Personel | liste | 1280 | Temsilci | Görevler (tüm kayıtlar) | h3 | 13/600 ink-muted | 0px | Tümü (7) (etiket satırında sağda) | **hayır**: "Tümü (N)" etiket satırında; gezinme-modeli.md:49 "altında" der (DESIGN.md:396 yer belirtmez) |
| Görevlendirme sırası | liste | 390 | Temsilci | Sıradaki kişi | h2 | 13/600 ink-muted | 8px | - | evet |
| Görevlendirme sırası | kayit | 390 | Temsilci | Onaylı görevler (tüm kayıtlar) | h3 | 13/600 ink-muted | 8px | - | evet |
| Görevlendirme sırası | kayit | 390 | Temsilci | Görevler (tüm kayıtlar) | h3 | 13/600 ink-muted | 0px | - | evet |
| Görevlendirme sırası | liste | 1280 | Temsilci | Sıradaki kişi | h2 | 13/600 ink-muted | 8px | - | evet |
| Görevlendirme sırası | kayit | 1280 | Temsilci | Onaylı görevler (tüm kayıtlar) | h3 | 13/600 ink-muted | 8px | - | evet |
| Görevlendirme sırası | kayit | 1280 | Temsilci | Görevler (tüm kayıtlar) | h3 | 13/600 ink-muted | 0px | Tümü (6) (etiket satırında sağda) | **hayır**: "Tümü (N)" etiket satırında; gezinme-modeli.md:49 "altında" der (DESIGN.md:396 yer belirtmez) |
| Takvim | liste | 390 | Temsilci | 8 Aralık Salı | h3 | 13/600 ink-muted | 0px | - | evet |

**Farklı uygulama: 6** · örnek: 28 · DESIGN.md'ye uymayan: 3

- `h2 13/600 ink-muted mb 8px` — 16 örnek (Duyuru kaydı (adres), Duyurular, Gelen kutusu, Görevler, Hesap, Onaylar, Personel, Görevlendirme sırası) · örnek görüntü: `local-artifacts/olcum/envanter/2026-12-06/ekran/bolum-duyuru-sayfasi-dogrudan-admin-390.png`
- `h3 13/600 ink-muted mb 8px` — 5 örnek (Duyuru kaydı (adres), Duyurular, Personel, Görevlendirme sırası) · örnek görüntü: `local-artifacts/olcum/envanter/2026-12-06/ekran/bolum-duyuru-sayfasi-dogrudan-admin-1280.png`
- `h2 13/600 ink-muted mb 0px` — 2 örnek (Onaylar, Personel) · örnek görüntü: `local-artifacts/olcum/envanter/2026-12-06/ekran/bolum-onaylar-kayit-admin-390.png`
- `h2 13/600 ink-muted mb 0px · eylem etiket satırında sağda` — 1 örnek (Onaylar) · örnek görüntü: `local-artifacts/olcum/envanter/2026-12-06/ekran/bolum-onaylar-liste-admin-1280.png`
- `h3 13/600 ink-muted mb 0px · eylem etiket satırında sağda` — 2 örnek (Personel, Görevlendirme sırası) · örnek görüntü: `local-artifacts/olcum/envanter/2026-12-06/ekran/bolum-personel-liste-admin-1280.png`
- `h3 13/600 ink-muted mb 0px` — 2 örnek (Görevlendirme sırası, Takvim) · örnek görüntü: `local-artifacts/olcum/envanter/2026-12-06/ekran/bolum-sira-kayit-admin-390.png`

### 6. Sayfa başı

| Ekran | Genişlik | Rol | Başlık | Yazı | Yer | Açıklama | Eylemler (sağ boşluk px) | Görünüm satırı | Yükseklik | DESIGN.md:265 page-title | Uyuyor mu |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Duyurular | 390 | Temsilci | Duyurular | 17/600 | header < main | - | Yeni duyuru (242) | - | 44 | 28/600 ister | evet |
| Duyurular | 390 | Ar.Gör | Duyurular | 17/600 | header < main | - | - | - | 0 | 28/600 ister | evet |
| Duyurular | 1280 | Temsilci | Duyurular | 13/500 | header < main | - | Yeni duyuru (1) | - | 44 | 24/600 ister | evet |
| Duyurular | 1280 | Ar.Gör | Duyurular | 13/500 | header < main | - | - | - | 44 | 24/600 ister | evet |
| Duyurular | 1440 | Temsilci | Duyurular | 13/500 | header < main | - | Yeni duyuru (1) | - | 44 | 24/600 ister | evet |
| Duyurular | 1440 | Ar.Gör | Duyurular | 13/500 | header < main | - | - | - | 44 | 24/600 ister | evet |
| Gelen kutusu | 390 | Temsilci | Gelen kutusu | 17/600 | header < main | - | - | - | 0 | 28/600 ister | evet |
| Gelen kutusu | 390 | Ar.Gör | Gelen kutusu | 17/600 | header < main | - | - | - | 0 | 28/600 ister | evet |
| Gelen kutusu | 1280 | Temsilci | Gelen kutusu | 13/500 | header < main | - | - | - | 44 | 24/600 ister | evet |
| Gelen kutusu | 1280 | Ar.Gör | Gelen kutusu | 13/500 | header < main | - | - | - | 44 | 24/600 ister | evet |
| Gelen kutusu | 1440 | Temsilci | Gelen kutusu | 13/500 | header < main | - | - | - | 44 | 24/600 ister | evet |
| Gelen kutusu | 1440 | Ar.Gör | Gelen kutusu | 13/500 | header < main | - | - | - | 44 | 24/600 ister | evet |
| Görevler | 390 | Temsilci | Görevler | 17/600 | header < main | - | Filtrele (255) | - | 44 | 28/600 ister | evet |
| Görevler | 390 | Ar.Gör | Görevler | 17/600 | header < main | - | Filtrele (255) | - | 44 | 28/600 ister | evet |
| Görevler | 1280 | Temsilci | Görevler | 13/500 | header < main | - | Görev oluştur (1) | var | 88 | 24/600 ister | evet |
| Görevler | 1280 | Ar.Gör | Görevler | 13/500 | header < main | - | Görev bildir (1) | var | 88 | 24/600 ister | evet |
| Görevler | 1440 | Temsilci | Görevler | 13/500 | header < main | - | Görev oluştur (1) | var | 88 | 24/600 ister | evet |
| Görevler | 1440 | Ar.Gör | Görevler | 13/500 | header < main | - | Görev bildir (1) | var | 88 | 24/600 ister | evet |
| Hesap | 390 | Temsilci | Hesap | 17/600 | header < main | - | - | - | 0 | 28/600 ister | evet |
| Hesap | 390 | Ar.Gör | Hesap | 17/600 | header < main | - | - | - | 0 | 28/600 ister | evet |
| Hesap | 1280 | Temsilci | Hesap | 13/500 | header < main | - | - | - | 44 | 24/600 ister | evet |
| Hesap | 1280 | Ar.Gör | Hesap | 13/500 | header < main | - | - | - | 44 | 24/600 ister | evet |
| Hesap | 1440 | Temsilci | Hesap | 13/500 | header < main | - | - | - | 44 | 24/600 ister | evet |
| Hesap | 1440 | Ar.Gör | Hesap | 13/500 | header < main | - | - | - | 44 | 24/600 ister | evet |
| Onaylar | 390 | Temsilci | Onaylar | 17/600 | header < main | - | - | - | 0 | 28/600 ister | evet |
| Onaylar | 1280 | Temsilci | Onaylar | 13/500 | header < main | - | - | - | 44 | 24/600 ister | evet |
| Onaylar | 1440 | Temsilci | Onaylar | 13/500 | header < main | - | - | - | 44 | 24/600 ister | evet |
| Personel | 390 | Temsilci | Personel | 17/600 | header < main | - | Yeni araştırma görevlisi (166) | - | 44 | 28/600 ister | evet |
| Personel | 1280 | Temsilci | Personel | 13/500 | header < main | - | Yeni araştırma görevlisi (1) | - | 44 | 24/600 ister | evet |
| Personel | 1440 | Temsilci | Personel | 13/500 | header < main | - | Yeni araştırma görevlisi (1) | - | 44 | 24/600 ister | evet |
| Görevlendirme sırası | 390 | Temsilci | Görevlendirme sırası | 17/600 | header < main | - | İndir (270) | - | 44 | 28/600 ister | evet |
| Görevlendirme sırası | 390 | Ar.Gör | Görevlendirme sırası | 17/600 | header < main | - | - | - | 0 | 28/600 ister | evet |
| Görevlendirme sırası | 1280 | Temsilci | Görevlendirme sırası | 13/500 | header < part=side-layout < main | - | İndir (1) | - | 44 | 24/600 ister | evet |
| Görevlendirme sırası | 1280 | Ar.Gör | Görevlendirme sırası | 13/500 | header < part=side-layout < main | - | - | - | 44 | 24/600 ister | evet |
| Görevlendirme sırası | 1440 | Temsilci | Görevlendirme sırası | 13/500 | header < part=side-layout < main | - | İndir (1) | - | 44 | 24/600 ister | evet |
| Görevlendirme sırası | 1440 | Ar.Gör | Görevlendirme sırası | 13/500 | header < part=side-layout < main | - | - | - | 44 | 24/600 ister | evet |
| Takvim | 390 | Temsilci | Takvim | 17/600 | header < main | - | Sınav ekle (254); Program ekle (127) | - | 44 | 28/600 ister | evet |
| Takvim | 390 | Ar.Gör | Takvim | 17/600 | header < main | - | - | - | 0 | 28/600 ister | evet |
| Takvim | 1280 | Temsilci | Takvim | 13/500 | header < main | - | Sınav ekle (128); Program ekle (1) | var | 88 | 24/600 ister | **hayır**: eylem sağ kenardan 128 px içeride |
| Takvim | 1280 | Ar.Gör | Takvim | 13/500 | header < main | - | - | var | 88 | 24/600 ister | evet |
| Takvim | 1440 | Temsilci | Takvim | 13/500 | header < main | - | Sınav ekle (128); Program ekle (1) | var | 88 | 24/600 ister | **hayır**: eylem sağ kenardan 128 px içeride |
| Takvim | 1440 | Ar.Gör | Takvim | 13/500 | header < main | - | - | var | 88 | 24/600 ister | evet |

**Farklı uygulama: 6** · örnek: 42 · DESIGN.md'ye uymayan: 2

- `telefon · başlık 17/600 üst çubukta · eylem ayrı satırda` — 6 örnek (Duyurular, Görevler, Personel, Görevlendirme sırası, Takvim) · örnek görüntü: `local-artifacts/olcum/envanter/2026-12-06/ekran/bas-duyurular-liste-admin-390.png`
- `telefon · başlık 17/600 üst çubukta · eylem yok` — 8 örnek (Duyurular, Gelen kutusu, Hesap, Onaylar, Görevlendirme sırası, Takvim) · örnek görüntü: `local-artifacts/olcum/envanter/2026-12-06/ekran/-`
- `masaüstü · başlık 13/500 panel başı satırında · eylem başlık satırında` — 6 örnek (Duyurular, Personel, Görevlendirme sırası) · örnek görüntü: `local-artifacts/olcum/envanter/2026-12-06/ekran/bas-duyurular-liste-admin-1280.png`
- `masaüstü · başlık 13/500 panel başı satırında · eylem yok` — 14 örnek (Duyurular, Gelen kutusu, Hesap, Onaylar, Görevlendirme sırası) · örnek görüntü: `local-artifacts/olcum/envanter/2026-12-06/ekran/bas-duyurular-liste-user-1280.png`
- `masaüstü · başlık 13/500 panel başı satırında + görünüm satırı · eylem başlık satırında` — 6 örnek (Görevler, Takvim) · örnek görüntü: `local-artifacts/olcum/envanter/2026-12-06/ekran/bas-gorevler-liste-admin-1280.png`
- `masaüstü · başlık 13/500 panel başı satırında + görünüm satırı · eylem yok` — 2 örnek (Takvim) · örnek görüntü: `local-artifacts/olcum/envanter/2026-12-06/ekran/bas-takvim-liste-user-1280.png`