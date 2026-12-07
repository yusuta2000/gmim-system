# E5 Takvim taslakları: skill incelemesi (2026-12-08)

Girdi: `.impeccable/decision/e5/sistem/` (git dışı), 8 ekran. Taslak ve kod değişmedi. Kararlar: [sozlesme.md](sozlesme.md) §16–19, [ADR-0039](../../decisions/ADR-0039-takvim-ekseni-role-gore.md). Ekran no: 1 Bölüm hafta, 2 Bölüm ay, 3 Bölüm gün, 4 Ar.Gör hafta, 5 Ar.Gör ay, 6 Ar.Gör gün, 7 telefon Temsilci, 8 telefon Ar.Gör.

## En önemli 8 öneri

1. **Bölüm gün görünümünü saat ızgarası yap:** ekran 3 hâlâ "işler listesi + kişiler listesi", §19.2 kararı ise kişiler × saatler (08–19); 1440'ta kişi sütunu 200 px kalınca saat başına ~80 px düşer, boş saate basınca 1 saatlik dilim. (impeccable; ekran 3, 7)
2. **İş türü renklerini durum renklerinden ayır:** görev yeşili ✓ kabul ve "Boş" ile, sınav mavisi DUİM ve "yanıt bekliyor" ile aynı renk; öneri sınav mor `oklch(0.54 0.17 295)`, görev zeytin `oklch(0.56 0.11 115)`, ders nötr `oklch(0.64 0.012 195)`, yokluk koyu nötr tarama `oklch(0.42 0.012 195)` (şerit); başlık/zemin 6.5–9.1:1, şerit/yüzey 3.3–8.4:1. (better-colors; bütün ekranlar)
3. **Türleri dolgu farkıyla değil şerit + dolgu tonuyla ayır:** bugünkü kodda sınav ve ders zemini arasındaki fark ΔE 1.2 (1.12:1); Fatih'in "ayırt edilmiyor" demesinin ölçülmüş nedeni bu; önerilen dolgularla en yakın çift ΔE 4.5, sınav–görev 9.2. (better-colors; kod `month-grid.tsx:121-123`, ekran 1, 2, 4, 5)
4. **Ay görünümünde anlamı renge bırakma:** ekran 2'de çipler 20 px ve yazısız, ✓ ? ✗ görünmüyor, ad yalnız fareyle (`title`); gün sütunu ~23 px, "CumCmtPaz" başlıkları birbirine yapışıyor; sütunu en az 32 px yap ve çipe tür harfi + durum simgesi koy. (better-interface, WCAG 1.4.1; ekran 2)
5. **Hafta bloğunu tek satıra sabitle:** uzun adla blok 5–8 satıra kırılıyor, kişi satırı 47 px'ten 150 px'e çıkıyor, "Termodinamik" hücreden taşıyor; blok 20 px, "13:30 Gemi Mak…" tek satır, hücrede en çok 2 blok + "+1", tam ad gün panelinde. (break-ui; ekran 1, 4)
6. **15 kişide ve dolu haftada ızgara kayabilsin:** kart `overflow:hidden` olduğu için 10.–15. kişi kesiliyor, kaydırma ipucu yok; kişi sütunu ve gün başlığı yapışkan, kişi satırı sabit 44 px (DESIGN.md satır kuralı). (break-ui + better-layout; ekran 1, 2, 3)
7. **Bugün ile seçili günü ayrı işaretle:** Çar 16 hem bugün hem seçili ve ikisi de aynı camgöbeği sütun (zeminle 1.11:1, tür dolgularıyla karışıyor); bugün = başlıkta `dept-ink` 600 sayı + 2 px alt çizgi, seçili gün = sütun `surface-selected` (1.31:1). (impeccable; ekran 1, 2, 3, 4, 5)
8. **Orta noktalı meta dizilerini ve "Boş" noktasını kaldır:** "188 puan · 21 gün önce", "3 iş · 1 ders · 4 kişi boş", "Yurtdışı · Hamburg" DESIGN.md "Don't" ihlali; "Boş" önündeki yeşil nokta süs; "Boş" tek başına yazı, sayılar ayrı sütun; aynı gün için "4 iş" (ekran 3 şerit) ve "3 iş · 1 ders" (panel) sayımı da birleştirilmeli. (hallmark sloplint 63; ekran 1, 2, 3, 7)

## Renk önerisi

İlke: iş türü rengi bir hue'da, durum renkleri (DESIGN.md, değişmez) başka hue'larda; aralarında en az 15° (better-colors "bir renk, bir anlam"). Önerilen tür hue'larının en yakın komşusu: sınav 295 → DUİM/yanıt bekliyor 255'e 40°; görev 115 → onay bekliyor 65'e 50°, onaylandı 155'e 40°. Ders ve yokluk renksiz: ders düz açık nötr, yokluk koyu nötr tarama (Deputy "Unavailable" gibi); kırmızı yalnız ✗ ve silmede kalır.

| Tür | Tema | Zemin | Şerit | Yazı | Yazı/zemin | Şerit/yüzey (≥3:1) |
|---|---|---|---|---|---|---|
| Sınav | açık | `oklch(0.930 0.036 295)` | `oklch(0.540 0.170 295)` | `oklch(0.400 0.150 295)` | 7.96:1 · Lc 78 | 5.40:1 |
| | koyu | `oklch(0.300 0.070 295)` | `oklch(0.720 0.130 295)` | `oklch(0.860 0.070 295)` | 8.96:1 · Lc −73 | 6.92:1 |
| Görev | açık | `oklch(0.940 0.055 115)` | `oklch(0.560 0.110 115)` | `oklch(0.400 0.085 115)` | 7.67:1 · Lc 80 | 4.52:1 |
| | koyu | `oklch(0.300 0.050 115)` | `oklch(0.730 0.110 115)` | `oklch(0.870 0.070 115)` | 9.24:1 · Lc −77 | 7.63:1 |
| Ders | açık | `oklch(0.955 0.004 195)` | `oklch(0.640 0.012 195)` | `oklch(0.450 0.015 195)` | 6.49:1 · Lc 77 | 3.32:1 |
| | koyu | `oklch(0.250 0.006 200)` | `oklch(0.560 0.010 200)` | `oklch(0.800 0.008 200)` | 8.57:1 · Lc −65 | 3.86:1 |
| Yokluk (tarama) | açık | `oklch(0.890 0.006 195)` / surface | `oklch(0.420 0.012 195)` | `oklch(0.320 0.013 195)` | 9.09:1 · Lc 77 | 8.35:1 |
| | koyu | `oklch(0.330 0.008 200)` / surface | `oklch(0.700 0.010 200)` | `oklch(0.900 0.006 200)` | 9.05:1 · Lc −80 | 6.72:1 |

Durum simgeleri mevcut token'larla, dört tür zemininin üstünde ölçüldü (en düşük–en yüksek):

| Simge | Token | Açık | Koyu |
|---|---|---|---|
| ✓ kabul | `status-approved-ink` | 5.83–7.11:1 | 6.82–8.94:1 |
| ? yanıt bekliyor | `status-pending-ink` | 5.51–6.71:1 | 7.12–9.34:1 |
| ✗ reddetti | `status-rejected-ink` | 5.12–6.24:1 | 5.80–7.60:1 |

Hepsi 4.5:1'i geçiyor. Dolgular arası fark (OKLab ΔE×100), açık: sınav–görev 9.2, sınav–ders 4.5, sınav–yokluk 5.5, görev–ders 5.6, görev–yokluk 7.4, ders–yokluk 6.5; koyu: 5.8–12.0. Karşılaştırma: taslakta 2.8–5.9, bugünkü kodda 1.2. Bütün değerler sRGB içinde; sınavın açık zemini sınırda (en çok C 0.037), chroma artırılmaz.

Taslakta ölçülen kusurlar: ders şeridi `oklch(.75 .01 195)` beyazda 2.22:1 (1.4.11 için 3:1 gerekir); Ar.Gör ay ekranında ay dışı gün numarası `#98a0a0` 2.66:1 (4.5:1 gerekir; `ink-muted` 7.33:1 verir). Bugün sütunu `accent-soft` zeminle 1.11:1: işaret olarak zayıf (öneri 7).

Yöntem: `oklch → sRGB` dönüşümü, WCAG 2 oranı ve APCA Lc, Python betiği (`/private/tmp/claude-501/s/698051516322/scratchpad/color/`, git dışı). Tarayıcıda ölçülmedi: değerler beyan edilen token çiftinden.

## Skill başına

**1. impeccable `critique`: çağrıldı.** Bağlam yüklendi (PRODUCT.md, DESIGN.md). Alt ajan açılmadı (bu oturum ana oturumdan devredilmiş tek ajan): skill'in devredilmiş salt-okunur yolu, `⚠️ DEGRADED: single-context (delegated read-only run)`. Nielsen: 22/36 (9. sezgisel n/a, taslakta hata durumu yok); en düşükler tutarlılık 2 (sayım farkı, bugün/seçili aynı, Ar.Gör haftası 5 gün / Temsilci 7 gün, gün görünümü kararla çelişik), hata önleme 2, esneklik 2. Bilişsel yük: 3 başarısızlık (orta): legend satırında 8 öğe + talimat metni, ay görünümünde hatırlama (renk → tür eşlemesi), yeşilin üç anlamı. Güçlü yanlar: kişi × gün ekseni amaca (§16) doğrudan cevap veriyor; sağ gün paneli "kim boş" sorusunu sırayla veriyor; Ar.Gör ekranları Google Takvim kalıbını tanıdık kuruyor. Dedektör (`impeccable detect`, 9 dosya): 325 bulgu: side-tab 133, design-system-color 126 (tür renkleri DESIGN.md'de yok), radius 24, font-size 13, cramped-padding 9, overused-font 9 (Inter, DESIGN.md'de kabul edilmiş: geçersiz), repeating-stripes 8 (yokluk tarama), low-contrast 2 (`5-argor-ay.html`, 2.7:1). Tarayıcı katmanı (overlay) çalışmadı: dosyalar `file://`, sunucu açılmadı.

**2. better-colors: çağrıldı.** Ölçüm yukarıda. Ek bulgu: "Boş" yazısı yeşil (`oklch(.42 .1 155)`, 8.06:1) kontrastta geçiyor ama görev ve ✓ ile aynı hue: anlam çakışması.

**3. break-ui: çağrıldı.** Kopyalar `/private/tmp/claude-501/s/698051516322/scratchpad/break/` (git dışı; veri değişti, CSS değişmedi). Sınırlar: ders adı en çok 160 (`src/features/calendar/schemas.ts:15`), görev başlığı en çok 1000 (`src/features/tasks/schemas.ts:35`), kişi adında sınır bulunamadı, gözetmen sayısı en çok 20.

| # | Ağırlık | Değer | Ne oluyor | Düzeltme |
|---|---|---|---|---|
| 1 | Kırık | 15 kişi | Hafta ve ayda 10.–15. satır kesik, kaydırma yok | Izgara kendi içinde kayar, kişi sütunu ve gün başlığı yapışkan |
| 2 | Kırık | "Gemi Makineleri İşletme Mühendisliği" | Hafta bloğu 5 satır, "Termodinamik" hücre dışına taşıyor | Tek satır, `min-width:0` + "…", tam ad panelde |
| 3 | Kırık | telefon, uzun ders adı | Sağdaki meta ekranın sağından taşıyor, "Selin / Yıldız" iki satır | Ad `flex-shrink:0`, meta tek satır "…" |
| 4 | Çirkin | aynı gün 3 iş | Ayşe'nin satırı 175 px, diğerleri 50 px; göz satırı kaybediyor | Hücrede 2 blok + "+1" |
| 5 | Çirkin | "Ayşegül Nur Karamanoğlu Büyükkaraca" | 200 px ad sütununda 2–3 satır, satır yüksekliği oynuyor | Ad tek satır "…" + önizleme kartı; puan satırı ayrı |
| 6 | Çirkin | "2 gözetmen" uzun sınav adında | "· 2 gözetmen" alt satıra yetim düşüyor | Gözetmen sayısı ayrı satır ya da sağda sabit |
| 7 | Kırılgan | 1280 px | 7 gün + 200 px ad + 320 px panel: gün sütunu ~68 px (hesap; taslak 1440'a sabit) | 1280'de panel kayar ya da 5 gün |
| 8 | Kırılgan | Ar.Gör aynı saatte iki iş | Taslakta çakışma yerleşimi yok | Yan yana iki şerit (Google Takvim) |

Dayananlar: ay görünümünde ad uzunluğu çipi bozmuyor (çipte yazı yok); boş hafta Bölüm'de anlamlı ("9 boş"); Ar.Gör ayında "+1 daha" var.

**4. better-interface: çağrıldı;** alt skill'lerin hepsi çağrıldı (better-accessibility, better-layout, better-writing, better-typography, better-colors, better-ui, better-motion). Sıralı bulgular:

| Ağırlık | Alan | Bulgu | Ekran |
|---|---|---|---|
| HIGH | Erişilebilirlik | Ay çiplerinde tür ve durum yalnız renkle (1.4.1); ad yalnız `title` ile, klavyeyle ulaşılamaz | 2 |
| HIGH | Yerleşim | 15 kişide içerik kesik, kaydırma ipucu yok | 1, 2 |
| HIGH | Renk | Yeşil üç anlamda (görev, kabul, boş); kırmızı iki anlamda (yokluk, reddetti) | hepsi |
| MEDIUM | Erişilebilirlik | Hücreye basma yeni etkileşim: 9 × 7 = 63 hücre; tek tek sekme yerine `role="grid"` ve ok tuşlarıyla gezinme, Enter ekleme penceresini açar; taslakta hiç düğme/odak yok (doğrulanamadı) | 1, 2, 3 |
| MEDIUM | Tipografi | Ay başlıkları ve telefon metinleri 11 px (DESIGN.md rolleri en küçük 12/13 px); gün numarası `tabular-nums` değil | 2, 7, 8 |
| MEDIUM | Yazı | Legend'de talimat cümlesi ("hücreye basınca o kişiye o güne ekle"): kalıcı ipucu boş hücrenin kendi üzerine gelme durumunda olmalı; "Kişi · sırayla" yerine "Görevlendirme sırası" (ürün dili) | 1, 2, 4 |
| MEDIUM | Yerleşim | Ar.Gör haftası 5 gün, Temsilci haftası 7 gün; hafta sonu sınavı Ar.Gör'de görünmez | 4 |
| LOW | Renk | Ders şeridi 2.22:1 (1.4.11), ay dışı gün no 2.66:1 | 1–3, 5 |
| LOW | UI | Bloklarda 6 px köşe, DESIGN.md ölçeği 8/12 | hepsi |
| LOW | Hareket | Taslakta hareket yok: doğru; panel içerik değişimi anında, hücre üzerine gelme ≤150 ms yalnız zemin rengi | — |

Doğrulanmayan: klavye yürüyüşü, ekran okuyucu, %200 yakınlaştırma, 320 px (taslaklar statik ve sabit genişlikte).

**5. hallmark `audit`: çağrıldı;** `sloplint.mjs --scope app`, 9 dosya: 411 FAIL, 92 REFLEX, 27 WARN. Render katmanı çalışmadı (puppeteer-core yok). Tasarıma dair olanlar: 63 orta noktalı meta + süs durum noktası (11, öneri 8); 3 yan şerit (16 WARN); 26a `:focus-visible` yok (9, uygulamada zorunlu); 19 "–" (5). Taslak temizliğine dair olanlar (kodda token var, uygulamaya geçmez): 48 literal renk 334, 7a saf `#fff` 34, 24b 4 px ölçek dışı boşluk 83, 20 damga yok 9, 34 `overflow-x: clip` 9.

**learn-taste:** çağrılmadı; oturum sonunda Fatih çağırabilir.

## Çelişen öneriler

- **Yan şerit (3 px sol kenar):** impeccable dedektörü (133) ve hallmark (gate 3) "kaldır" diyor; takvimde tür rengini taşıyan tek yer şerit (Google Takvim, DESIGN.md takvim blokları). Öneri: şerit kalır, DESIGN.md'de takvim için adlı istisna olarak yazılır.
- **"–" yasağı:** hallmark tireyi yasaklıyor; tarih aralığında ("14–20 Aralık", "09:30–11:30") en dash tipografik olarak doğru (better-typography). Tarih aralığında tire kalır.
- **Yokluk taraması:** impeccable "repeating-stripes" diyor; Deputy ve öneri 2 taramayı "müsait değil" işareti olarak kullanıyor. Tarama anlam taşıdığı için kalır, rengi nötr olur.

## Fatih'in kararı gereken

1. **Görev rengi:** zeytin (öneri; sınavdan en ayrık, ΔE 9.2) mi, pembe-mor 345 mi (sınavla ΔE 3.3, kırmızıya 42°) mi, yoksa görev yeşil kalıp ✓ kabulün rengi mi değişsin (durum token'ları değişir, bütün ekranları etkiler)?
2. **Yokluk rengi:** kırmızı tarama (taslak) mı, koyu nötr tarama (öneri; kırmızı yalnız ✗ ve silmede kalır) mı?
3. **Bölüm ay görünümü:** 4 hafta × kişi ızgarasında çip yazısız kalıyor; çipe tür harfi + durum simgesi mi (öneri 4), yoksa ay yerine 2 hafta mı?
