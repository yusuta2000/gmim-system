# 2026-12-05 — E2 Görevlendirme sırası

## Context

Ürün temeli ekran listesinin ikinci işi. Puan Tablosu, [ADR-0023](../../decisions/ADR-0023-adalet-gorunurlugu.md)'e (adalet görünürlüğü) göre "Görevlendirme sırası" ekranına çevrildi. Spec: [`docs/specs/2026-12-05-e2-gorevlendirme-sirasi.md`](../../specs/2026-12-05-e2-gorevlendirme-sirasi.md). Biletler yerel: `.scratch/e2-gorevlendirme-sirasi/issues/01..06`. 2026-12-04 yürüyüşünde H1 2/3, D1 hayır, Y8 ekran dilinde tutmuyordu.

## Objectives

- H1 "Neden yine ben?" 3/3: yazılı kural, kendi puanı ve sırası, eşit paya göre yer.
- D1: dağılım ve eşit pay tek ekranda (Başkan, Dekan).
- Y8: kullanıcıya görünen metinde "sıralama", "lider", "Puan Tablosu" yok.
- Şemaya dokunmadan; production'a yazmadan; push yok.

## Starting state

- Dal `claude/e2-gorevlendirme-sirasi-8814e0` (worktree), başta `bf017f1`. Yolda E1 (Onaylar kuyruğu) yerel main'e birleşti (`5373cf7`); dal onun üstüne taşındı.
- `.env.local` ve `local-e2e-credentials.json` ana checkout'a symlink (içerik yazdırılmadı). Dev sunucusu staging veritabanına bağlı.
- Staging'de dönem tablosu (`AcademicPeriod`) yok; dönem başı yalnız işlem günlüğünden okunuyor.

## Work completed

| Bilet | Commit | Ne |
|---|---|---|
| 01 | `37a941d` | Ad ve dil: sayfa, kenar çubuğu, telefon sekmesi "Sıra", geri bağlantı, liste adı, indirme menüsü, Excel sayfa adı, iki cümlelik kural, yardım. |
| — | `16ad200` | E1'in eski adı arayan testi yeni ada uyarlandı (rebase sonrası). |
| 02 | `d70f57b` | Eşit pay ve sapma (`fairShareOf`, sıra modülünün yanında), uçta `fairShare` + `deviation`, ekranda "Sizin yeriniz" ve eşit pay; ADR-0025, GLOSSARY. |
| 03 | `8aad1f7` | "Tablo yok" kuralı dönem modülüne taşındı (davranış aynı). |
| 03 | `dc886e4` | Dönem başı (`findPeriodStart`), tek gruplu okumayla dönem görev sayısı ve son görev; görünürlük matrisi belgesi; kişi kaydında "Onaylı görevler (tüm kayıtlar)". |
| 05 | `a99282e` | Excel'de "Eşit Paydan Sapma", "Bu Dönem Görev", "Son Görev"; ekranla aynı fonksiyonlar. |
| 04 | `8d1c01a` | Sapma çubuğu, tam genişlik tek satır, telefonda iki satır, başta üç blok yan yana, yardım metinleri. |
| inceleme | `b939864` | Kod incelemesi ve bağımsız görsel inceleme düzeltmeleri: sapma gösterilen paydan okunur, cümle biçimi format modülünde, Excel satırı tek okuma, tek satır düzen 768 px'ten, en kısa çubuk 3 px. |
| 07 | `1849d03` | ADR-0027 sonrası sapmanın biçimi `impeccable critique` + `dataviz` ile yeniden seçildi: satır çubuğu kaldı; "(siz)" kısalan adın dışında, telefonda "sapma" sözü, kendi sapma satırı belirgin, orta çizginin anlamı yazılı. |
| 06 | (bu kayıt) | DESIGN.md, değişmezler (G3 düzeldi, Y8 kapandı), ADR-0023 durumu, değişiklik günlüğü, CURRENT, INDEX. |

## Why these choices were made

- **Biçim seçimi (bilet 07, ADR-0027).** Ana oturum, uygulama sırasında sapmanın görsel biçimini spec'te açık bıraktı. `impeccable critique` iki ayrı alt ajanla koştu (A tasarım, B dedektör). Üç çıta ürünün ekranı kaynağından açıldı: PagerDuty Responder Insights ve incident.io Pager load (ikisi de kişi başına sade sayı tablosu; incident.io'da üstte ayrı, adsız bir zaman grafiği) ile Excel'in hücre ortası eksenli veri çubukları. Satırdaki çubuk seçildi, çünkü her işareti bir ada bağlayan tek biçim o; telefonda yer de almıyor. Sade sayı "bir bakışta"yı karşılamıyor; üstte tek dağılım görseli adsız ve telefonda dokunulamıyor. Ayrıntı bilet 07'de.

- Sapma toplam puandan okunur, çünkü sıra da toplam puanla kurulur; böylece sırada önde olanın sapması hiçbir zaman daha yüksek olmaz (ADR-0025, ADR-0023 madde 1'den bilinen fark).
- Dönem başı iki kaynaktan yeni olanı: dönem tablosu canlıda yok, olunca da son sıfırla/taşı işlemi açık dönemden yeni olabilir.
- Çubukta iki yön aynı nötr ton: payın üstü "kötü" değil; yön konumdan ve işaretten okunur.
- "Bölüm ortalaması" yerine "Kişi başına düşen": eşit paya ikinci bir ad vermemek için (better-writing).

## How it was implemented

- `src/features/points/rank.ts`: `fairShareOf` (bir ondalık yuvarlama, −0 yok).
- `src/features/periods/server/period-service.ts`: `isMissingPeriodStorage` (taşındı), `findPeriodStart`.
- `src/features/points/server/period-tasks.ts`: `readPeriodTasks`: İstanbul günü, onaylı, telafi hariç, `assistantId in` ile tek `groupBy`.
- `src/app/api/points/route.ts` ve `src/app/api/export-excel/route.ts` bu üç fonksiyonu çağırır; yeniden hesap yok.
- `src/components/design-system/point-row.tsx`: isteğe bağlı sapma, sayı, son görev; `lg:contents` ile masaüstünde tek satır, altında iki satır; `DeviationBar`. Gelen kutusu ve vitrin bu alanları vermez.
- `src/lib/format.ts`: `formatDecimal`, `formatDeviation`, `deviationLabel`, `formatDay` 'list' ve 'spoken'.

## Verification and evidence

**Testler.** Her bilette önce kırmızı (01: 33, 02: 17, 03: 16, 05: 1, 04: ekran), sonra yeşil. Son tam koşu (`1849d03` üstünde): `bun run test` → 2673 geçti / 7 atlandı. `bun run typecheck` temiz. `bun run lint` temiz. `bun run docs:check` → 0 hata. `bun run build` → exit 0 (rotalar `/points`, `/points/[id]`, `/api/points`). Ölçümler bilet 07'den sonra son kodla yeniden koşuldu; aşağıdaki sayılar o koşunun. Not: `design-system` içindeki bir kayıt kapanış zamanlama testi bir tam koşuda kırmızı oldu, tek başına 3/3 geçti (E2 dışı, yük altında zamanlama).

**Yürüyüş** (`local-artifacts/olcum/e2-once/yuruyus`, `e2-sonra/yuruyus`; staging, Ar.Gör / Başkan / Dekan, masaüstü ve telefon):

| Ölçüt | Önce | Sonra |
|---|---|---|
| A-4 kural yazılı | evet (bir cümle) | evet (iki cümle) |
| A-4 kendi puanı ve sırası | evet | evet ("Sizin yeriniz") |
| A-4 eşit paya göre yer | hayır | evet |
| **H1** | **2/3** | **3/3** |
| D-1 eşit pay ya da sapma (Başkan, Dekan × 2 cihaz) | hayır (4/4) | evet (4/4) |
| **D1** | **hayır** | **evet** |

Sonra koşusunda yürüyüş betiğinin iki satırı yeni ada uyarlandı (gezinme adı "Görevlendirme sırası/Sıra", kural metni küçük harfle aranıyor); fark `e2-sonra/yuruyus/walk.mjs`'de. `dagilim_gorseli` ölçüsü önce de sonra da 1 sayıyor (svg simge); çubuk svg değil, D1 kararı sapmaya ve görüntüye bakıyor.

**improve-ui** (`arayuz-katman.mjs`; `/points`, kişi kaydı, `/dashboard`; Ar.Gör, Temsilci, Başkan; 1440 ve 390; açık 18 + koyu 12 satır):

| Ekran | Önce: boyut / renk / dolu düğme / axe / taşma | Sonra |
|---|---|---|
| `/points` 1440 (Ar.Gör / Temsilci / Başkan) | 2–3 / 3 / 0–1 / 0 / 0 | aynı |
| `/points` 390 | 5 / 3 / 0–1 / 0 / 0 | aynı |
| Kişi kaydı 1440 Ar.Gör | 4 / 4 / 0 / `scrollable-region-focusable(1)` / 0 | aynı (E2 öncesinden) |
| Kişi kaydı diğer | 5 / 4–5 / 0–1 / 0 / 0 | aynı |
| `/dashboard` | 4–5 / 5 / 0–1 / 0 / 0 | aynı |

Hiçbir sayı kötüleşmedi.

**Yerleşim** (`e2-sonra/04/yerlesim.json`): 320/375/390/768/1024/1440 × açık/koyu × Ar.Gör/Temsilci, sayfa taşması 24/24 sıfır. 1440'ta satır = liste = panel = 1126 px. 768 altında en kısa satır 75 px; 768'de tek satır, 51 px (dokunma hedefi ≥ 44). Ara koşu görüntüleri `e2-sonra/04-ilk/`; son koşuda 24 ekran görüntüsü ve klavye görüntüsü (`klavye-enter.png`). Klavye: Tab ilk satıra, Enter önizlemeyi açıyor. Gelen kutusu şeridi önce/sonra piksel farkı 0 (1440); vitrin farkı yalnız bölüm etiketi.

**Y8 taraması:** kullanıcıya görünen kaynakta "sıralama|puan tablosu|lider" yok; kalan iki eşleşme test sabiti (`src/test/copy.ts`). Ana sayfa ("Sıradaki görevliler") ve görev penceresi ("6. sırada, 400 puan") aynı yönde ve aynı dilde.

**Elle stil taraması:** iki ekran dosyasında eklenen satırlarda elle yazı boyutu, ağırlık ya da renk yok; `impeccable detect` `[]`.

## Data, security, and environment impact

- Production'a ve staging'e veri yazılmadı (yalnız okuyan ölçümler).
- Şema ve migration değişmedi. Yeni bağımlılık yok.
- Sır yazdırılmadı; ölçüm betikleri giriş bilgisini dosyadan okur.

## Commits and deployments

Dal `claude/e2-gorevlendirme-sirasi-8814e0`, main `5373cf7` üstünde. Push yok, main'e birleştirme yok (Fatih'in onayı bekleniyor).

## Decisions created or superseded

- Yeni: [ADR-0025](../../decisions/ADR-0025-esit-pay-ilk-surum-ve-donem-basi.md) (K1: toplam puandan sapma, dönem başı, gün bazında karşılaştırma, telafi sayılmaz).
- [ADR-0023](../../decisions/ADR-0023-adalet-gorunurlugu.md) Status: kısmen uygulandı; kararlar değişmedi.

**Kod incelemesi** (`code-review`, iki Sonnet alt ajanı, standart ve spec ekseni):
- Standart ekseni: 1 kesin ihlal, ekranda `toLocaleUpperCase` ("ekranlar Intl/toLocale çağırmaz"). Düzeltildi. Excel'de aynı okumanın üç kez yapılması düzeltildi. Kalan yargı notları (satır parçasında dört alanın tek nesne olması, `QueueRow` ayrımı, ekran ve Excel'in birleştirme adımının ortak fonksiyona alınması) yapılmadı; aşağıda "açık kalan".
- Spec ekseni: eksik yok. Yuvarlama bulgusu ("toplam − gösterilen pay" gösterilen sapmadan 0,1 sapabiliyordu) kırmızı testle (205 ÷ 20) yakalandı ve düzeltildi. `formatPoints`'in her yerde ondalık virgülü kabul edilebilir (tam sayılar değişmiyor).

**Bağımsız görsel inceleme** (Sonnet alt ajanı, impeccable ve hallmark ölçütleri; rapor `local-artifacts/olcum/e2-sonra/gorsel-inceleme.md`): yüksek bulgu yok; orta 3, düşük 7. İşlenenler:
- orta 1: küçük çubuk görünmüyordu → alan genişledi, en az 3 px;
- orta 3: 320'de "6 / 10" bölünüyordu → bölünmez boşluk;
- düşük 7: 768'de boş sağ yarı → tek satır düzen 768'den;
- düşük 9: "Kişi başına düşen" tekrarı → kaldırıldı;
- düşük 10: telefonda birimsiz sapma → "sapma" sözü (bilet 07).

Bilinçli olarak işlenmeyenler (DESIGN.md kararıyla çelişiyor, Fatih'e):
- orta 2: telefonda baş bloklar ilk ekranı dolduruyor; spec başta üç parça istiyor;
- düşük 4: ad ile sayılar arası geniş; "liste panelin tamamı" kararı;
- düşük 5: kendi satırına zemin; "(siz) kutusuz" kararı;
- düşük 6: Temsilci satırı iki satır; rol adın altında;
- düşük 8: sıradaki kişinin adı rakamdan küçük; `figure` puana ayrılmış.

## Remaining work and explicit blockers

- Fatih'in gözü (bilet 06'nın son ölçütü); commit/push onu bekliyor.
- Ertelenen: süreye göre eşit pay (Ş3), önceki dönemler ve barem dökümünün döneme göre süzülmesi (dönem tablosu canlıya geçince), kişi kaydında sapma (E3).
- `src/test/copy.ts` içinde kullanılmayan `notSuccessRanking` sabiti; silmek ayrı öneri.
- Kod incelemesinin yargı notları (refactor, onayla): `PointRow`'a tek `queue` nesnesi; ekran ve Excel'in ortak "sıra sayıları" fonksiyonu.
- Görsel incelemenin DESIGN.md'ye dokunan beş bulgusu (yukarıda); Fatih'in kararı.
- Spec ve DESIGN.md "ADR-0027"yi anıyor; o ADR ana checkout'ta, henüz commit'li değil (ana oturumun işi).
- 320 px'te üst çubukta ekran adı "Görevlendirm…" diye kısalıyor (kabuk davranışı; ad uzadı).

## Instructions for the next session

- Ölçümleri yinelemek: `local-artifacts/olcum/e2-sonra/` altındaki `yuruyus/walk.mjs A-4|D`, `04/yerlesim.mjs`, `parca.mjs`; improve-ui komutu bilet 01 yorumunda.
- E3 (kişi kaydı) sapmayı `fairShareOf` ve `readPeriodTasks`'tan almalı; yeniden hesap yazmamalı.

## Addenda

- **2026-12-05, sapmanın biçimi: yalnız sayı (Fatih).** Fatih bilet 07'de tutulan satır çubuğunu beğenmedi. Ardından denenen "üstte tek dağılım şeridi" için de "güzel değil, niyeti ne?" dedi. Sapmanın işi bir soruya cevap vermek: Ar.Gör için "payımın üstünde miyim, altında mı?", yönetici için "çok üstte ya da altta kalan var mı?". Bunu işaretli sayı veriyor; liste puana göre dizili olduğu için dağılım sıradan okunuyor. Çubuk ve şerit kaldırıldı. Yardım, değişiklik günlüğü ve DESIGN.md güncellendi. Ders: biçimden önce soru cümleyle yazılır. Bilet 07'deki çubuk seçimi geçersiz.
