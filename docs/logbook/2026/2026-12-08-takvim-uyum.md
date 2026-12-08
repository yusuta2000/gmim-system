# 2026-12-08 — Takvim uyumu koşusu (orkestratör)

## Context

E5 Takvim sonrası görsel ve yapısal uyum için [ADR-0043](../../decisions/ADR-0043-takvim-gorsel-uyum.md), [takvim uyum spec'i](../../specs/2026-12-08-takvim-uyum.md) ve 10 bilet (`.scratch/takvim-uyum/issues/01..10`) hazırlandı. Yönetim brifi (`.scratch/takvim-uyum/YONETIM.md`) uyarınca `e5-takvim` dalında sırayla, insansız uygulanır.

## Objectives

`.scratch/takvim-uyum/issues/` altındaki 01–10 biletlerini sırayla tek alt ajanlarla uygulamak, her bilette tam test paketi (`test`, `typecheck`, `lint`, `docs:check`), 4 rotada 1440/1280/390 açık/koyu tarayıcı görsel kontrolü ve ölçüm eşiklerini doğrulamak, sonunda `bun run build` geçmek.

## Starting state

- Dal: `e5-takvim`, başlangıç commit'i: `4944984` (`07b96e6` ADR-0043 ve spec dalda mevcut).
- `git status`: temiz.
- Port 3000: boş.
- Ölçüm araçları: `local-artifacts/olcum-araclari/node_modules/playwright-core` ve `local-artifacts/olcum-araclari/takvim/takvim-genislik.mjs` hazır.

## Work completed

- **Bilet 01 (`01-bos-hucre-ve-kisi-satiri.md`):** `RosterGrid.PersonCell` alt satırı `flex-nowrap` (puan kesilmez, son görev `truncate`) yapıldı; `RosterGrid.EmptyCellButton` `absolute inset-0` ile köşesiz tam hücre düğmesine çevrildi; `globals.css` 1280–1439 kişi sütunu `10rem` oldu; `DESIGN.md` güncellendi (`ADR-0043 madde 5`). Commit'ler: `918a030`, `16f4747`. Doğrulama: `bun run test` (183/184 dosya, 3077 geçti, 7 ortam atlaması), `typecheck`, `lint`, `docs:check` 0 hata; `kanit-cek.mjs` 48/48 PNG (`.impeccable/kanit/takvim-uyum/01/`, 4 rota × 2 rol × 3 genişlik × 2 tema) `issueCount: 0`, görsel inceleme temiz. Ölçüm (`takvim-genislik.mjs` `/calendar?date=2026-12-10`): tek/sıfır işli satırlar 1280/1366/1440/1680 px'te tek değer **57 px** (önce 57 ve 75), ölü şerit **0 px, 0/62** (önce 19 px, 26/62); 2 iş + `+1` satır **76 px** (1280/1366) ve **80 px** (1440). Karar notu: 3 (ölçüm portu `3007`, E5 öncesi envanter temel çizgisi, paralel giriş ekranı değişikliklerini koruyan seçici commit).
- **Bilet 02 (`02-takvim-bicimleri.md`):** `src/lib/format.ts` (`formatWeekRange`, `formatTimeSlot` U+2013, `formatDay('dayMonth')`, `formatMissing`) tek biçim kaynağı oldu (`spoken` korundu); `calendar-board.ts`, `department-day-panel.tsx` (mor saat kutusu kalktı, kişi adları 13/500, kişi satırlarında `RosterGrid.Item`, gözetmenlerde ikon + sözcük), `cell-add-menu.tsx` (tam ay adı), `exam-record.tsx`, `event-card.tsx`, `month-grid.tsx` (`{n} eksik`) ve `DESIGN.md` (`ADR-0043 madde 4`) güncellendi. Commit'ler: `f0e0604`, `fa4a097`, `4834e2c`, `6190a0e`. Doğrulama: `bun run test` (184/185 dosya, 3080 geçti, 7 ortam atlaması; görünürlük matrisi değişmeden yeşil), `typecheck`, `lint`, `docs:check` 0 hata; `rg` takvim üretim UI'larında 0 elle saat/eksik; `kanit-cek.mjs` 48/48 PNG (`.impeccable/kanit/takvim-uyum/02/`) `issueCount: 0`, görsel inceleme temiz. Ölçüm (`probe-varlik.js`, 1280/1366/1440/1680): kişi adı **1** (önce 2), ders **2** (önce 3), saat **1** (önce 3). Karar notu: 2 (`inbox-user`/`inbox-manager` kapsam dışı `'spoken'` korundu, E5 öncesi envanter temel çizgisi).
- **Bilet 03 (`03-secili-gun-rozeti.md`):** `globals.css`'te ortak `@utility selected-day-badge` tanımlandı; `RosterGrid.ColumnHeader`/`Cell` ve `MonthGrid` (hafta gün başlığı + ay tarih düğmesi) seçili gün numarasını koyu rozetle işaretledi, seçili sütun zemini kaldırıldı (yapışkan başlık opak zemini, bugün 1 px çerçevesi ve telefon gün şeritleri korundu); `DESIGN.md` "Takvim" ve "Yüzeyler" `surface-selected` notu güncellendi (`ADR-0043 madde 1`). Commit'ler: `711f924`, `bb0829d`. Doğrulama: `bun run test` (184/185 dosya, 3083 geçti, 7 ortam atlaması), `typecheck`, `lint`, `docs:check` 0 hata; `kanit-cek.mjs` 48/48 PNG + 14 ek durum görüntüsü (`.impeccable/kanit/takvim-uyum/03/`) `issueCount: 0`, görsel inceleme temiz. Ölçüm (Chromium `getComputedStyle`, açık ve koyu): seçili hafta içi hücre = normal hafta içi hücre (`weekdayEqual: true`), seçili hafta sonu = normal hafta sonu (`weekendEqual: true`), yapışkan başlık `scrollTop: 200` sabit ve opak, 390 px telefon 7/7 hedef ≥ 44 px (`48.3 × 50.3 px`, `overflowX: 0`). Karar notu: 1 (E5 öncesi envanter temel çizgisi).
- **Bilet 04 (`04-tek-arac-satiri.md`):** `MonthGrid`'e `periodSlot` yuvası eklendi; masaüstünde Bölüm, Benim, Kişi ve Ar.Gör yüzleri `PageHeader` `view` yuvasında tek araç satırına birleşti (`yüz/alan seçici · (kişi seçici) · Bugün · ‹ › · dönem adı (13/500 tabular, aria-live="polite") · görünüm seçici`), iki `SegmentedSwitch` `compact` (32 px kap / 24 px düğme) yapıldı, büyük `figure` satırı kalktı; telefonda yerleşim korundu ve dönem adı 13/500 oldu; `DESIGN.md` (`figure`, `Sayfa başı`, `Takvim`) güncellendi (`ADR-0043 madde 2`). Commit'ler: `fd6f2f8`, `d615308`, `4e0c64a`. Doğrulama: `bun run test` (184/185 dosya, 3088 geçti, 7 ortam atlaması), `typecheck`, `lint`, `docs:check` 0 hata; `kanit-cek.mjs` 48/48 PNG + 1024/1279 px Kişi görüntüleri (`.impeccable/kanit/takvim-uyum/04/`) `issueCount: 0`, görsel inceleme temiz. Ölçüm: `Bugün` x değeri Bölüm ve Benim (hafta/ay/gün) hepsinde **426.9 px** (sapma 0 px); 1366 × 860'ta **10/10** kişi satırı kaydırmadan görünür (önce 9), sayfa başı **2** satır (önce 3), 22 px yok; `probe-seg.js` iki seçici **32 px / 24 px** (Görevler'e eşit); 1024/1279 px uzun tarih + uzun ad taşma **0**. Karar notu: 3 (`personal-calendar-face.tsx` `periodSlot` + yükleme sırasında dönem grubu, 1024–1279 px `Kimin takvimi` etiketi `sr-only`, E5 öncesi envanter temel çizgisi).
- **Bilet 05 (`05-acik-izgara-ve-lejant.md`):** `RosterGrid` ve `MonthGrid` dış sol/üst çizgileri kaldırıldı; yapışkan köşe, kişi hücresi (`1280–1439` dahil) ve saat ekseni sayfa başlığı sol kenarına (`pl-0` / `left-0`) hizalandı; yatay kaydırmada hücre içi `z-10` → `z-1` katman düzeltmesi yapıldı; `RosterGrid.Legend` `KIND_TONE` + `ITEM_CHIP_BASE` iş kutusuna geçirilip `range` prop'u ile ay görünümünde harf (`S Sınav`, `G Görev`, `D Ders`, `Y Yokluk`) gösterdi; `DESIGN.md` "Takvim" açık ızgara ve lejant cümleleri güncellendi (`ADR-0043 madde 3 ve 6`). Commit'ler: `50e267e`, `0cf923b`, `60cb647`. Doğrulama: `bun run test` (184/185 dosya, 3092 geçti, 7 ortam atlaması), `typecheck`, `lint`, `docs:check` 0 hata; `kanit-cek.mjs` 48/48 PNG + kaydırılmış ay / bugün üst kenar görüntüleri (`.impeccable/kanit/takvim-uyum/05/`) `issueCount: 0`, görsel inceleme temiz. Ölçüm (1280/1366/1440 px): başlık, köşe, kişi adı ve lejant ilk metni tümünde **273 px** (**0 px fark**, önce 273/284/291); iki yönde kaydırılmış ay köşe/kişi sütunu opak ve sabit; `--radius-control: 2px` sarsmada iş kutusu ve lejant birlikte değişti. Karar notu: 1 (E5 öncesi envanter temel çizgisi).
- **Bilet 06 (`06-gun-paneli-kenari.md`):** `RosterGrid.Layout` `xl:items-stretch` yapıldı (sol `hairline` ayırıcı her içerik boyunda tam boy iner) ve `RosterGrid.Panel`'e `xl:pr-2` eklendi; `DepartmentDayPanel` kişi satırları `-mx-2 px-2` ile tek sol kenara hizalandı ve hover zemini yazıyı itmeden dışarı taşar oldu; `DESIGN.md` "Takvim" gün paneli cümlesi güncellendi (`ADR-0043 madde 3`). Commit'ler: `a5ee3aa`, `c90975c`. Doğrulama: `bun run test` (184/185 dosya, 3092 geçti, 7 ortam atlaması), `typecheck`, `lint`, `docs:check` 0 hata; `kanit-cek.mjs` 48/48 PNG + 1440/1366 hover görüntüleri (`.impeccable/kanit/takvim-uyum/06/`) `issueCount: 0`, görsel inceleme temiz. Ölçüm (`probe-panel.js`): başlık / bölüm / kişi adları sol kenarı `1280` **936/936**, `1366` **1022/1022** (önce 1022/1028), `1440` **1096/1096** (**0 px fark**); ayırıcı alt kenarı = ızgara+lejant alt kenarı (`panelMinusMain: 0 px`, boş günde de); `--hairline` sarsma testi ızgara ve panel ayırıcısında birlikte değişti. Karar notu: 1 (E5 öncesi envanter temel çizgisi).
- **Bilet 07 (`07-ortak-gun-basligi.md`):** `CalendarDayHeaderLabel` ortak etiket parçası `roster-grid.tsx`'ten dışa açılıp `MonthGrid` ile paylaşıldı; `globals.css`'te `@utility bg-calendar-weekend` (`color-mix(in oklab, var(--surface-sunken) 50%, var(--canvas))`) ile iki ızgarada opak ve eşit hafta sonu zemini kuruldu; `MonthGrid` saat sütunu `minmax(64px, max-content)` + `Tüm gün` `whitespace-nowrap` ve `20:00` alt kenardan 4 px içeride konumlandı; `DESIGN.md` "Takvim" güncellendi (`ADR-0043 madde 7`). Commit'ler: `128cd65`, `ec55ca5`, `d36e68d`. Doğrulama: `bun run test` (184/185 dosya, 3095 geçti, 7 ortam atlaması), `typecheck`, `lint`, `docs:check` 0 hata; `kanit-cek.mjs` 48/48 PNG (`.impeccable/kanit/takvim-uyum/07/`) `issueCount: 0`, görsel inceleme temiz. Ölçüm: iki yüzde gün adı/sayı stilleri birebir eşit; hafta sonu − sayfa zemini OKLCH L farkı açık **−0.0068**, koyu **−0.0118** (hedef ≥ −0.015, iki ızgarada eşit; önce koyu −0.025); `Tüm gün` tek satır (`textRectCount: 1`), `20:00` alt kenardan **4 px** içeride. Karar notu: 3 (`bg-calendar-weekend` token seçimi, `Tüm gün` `minmax(64px, max-content)` genişliği, E5 öncesi envanter temel çizgisi).
- **Bilet 08 (`08-cok-saatli-is.md`):** `buildBoardDayHours` içine `BoardHourSpan` (`single`/`start`/`middle`/`end`) konum bilgisi eklendi (`colSpan` yok); `RosterGrid.Item` `span` prop'uyla adsız devam parçası çizip komşu saat hücreleri arasında `0 px` dikişle birleşti (tam `aria-label`, eşzamanlı işler ve kaplanmış saatte ekleme düğmesi korundu); `DepartmentCalendarFace` gün aralığında bağlandı; `DESIGN.md` "Takvim" Gün görünümü güncellendi (`ADR-0043 madde 8`). Commit'ler: `7166bc8`, `441e357`, `671b484`, `2acc560`, `09d8570`. Doğrulama: `bun run test` (184/185 dosya, 3097 geçti, 7 ortam atlaması), `typecheck`, `lint`, `docs:check` 0 hata; `kanit-cek.mjs` 48/48 PNG (`.impeccable/kanit/takvim-uyum/08/`) `issueCount: 0`, görsel inceleme temiz. Ölçüm (`/calendar?view=day&date=2026-12-08`, 1440/1280 px): `colspanCount: 0`, `gapPx: 0`, `topDiffPx: 0`, `heightDiffPx: 0`, `sameBg: true`, 11:00 saatinde ekleme düğmesi mevcut. Karar notu: 3 (`RosterGrid.Item` `span` API'si, `0.25rem` gün hücresi dikişi, E5 öncesi envanter temel çizgisi).
- **Bilet 09 (`09-sinav-ekle-secili-gun.md`):** `calendar-screen.tsx` `resolveSelectedDay` ile etkin yüzün seçili gününü (Bölüm: adres ya da `istanbulDay()`, Benim/Kişi: `calendarPeriod` seçili günü) çözüp sayfa başındaki `Sınav ekle` `ExamForm` açılışına `initial={{ date: selectedDay }}` (saatler boş) verdi; hücre menüsü açılışı değişmedi (`ADR-0043 madde 9`). Commit'ler: `ead5a18`, `41006b5`. Doğrulama: `bun run test` (184/185 dosya, 3101 geçti, 7 ortam atlaması), `typecheck`, `lint`, `docs:check` 0 hata; `kanit-cek.mjs` 48/48 PNG + 1440 pencere & 390 alttan sayfa açık (`Tarih: 10.12.2026`, saatler boş; `.impeccable/kanit/takvim-uyum/09/`) `issueCount: 0`, görsel inceleme temiz. Karar notu: 0.
- **Bilet 10 (`10-kapanis.md`):** `DESIGN.md` "Takvim" son denetimi tamamlandı (hafta sonu 1280–1439 `3rem` yalnız ikon / ≥ 1440 `4.75rem` ad kesilebilir notu, `Sınav ekle` madde 9 notu, "Uygulanmayı bekleyen görsel uyum kararları" notu kaldırıldı), `ADR-0042` madde 2/5/8 karşı işareti doğrulandı, `GLOSSARY.md` (`domain-modeling`) güncellendi (`Seçili zemin` netleştirildi; `Kişi × gün çizelgesi`, `Gün paneli`, `Seçili gün rozeti`, `Devam parçası` eklendi). Geçici `bun run dev -- -p 3000` (`trap` ile kapandı) üzerinde tam yeniden ölçüm (`local-artifacts/olcum/takvim-uyum-sonra*`), sarsma testi (`PERTURB_CSS`), 26 hücreli durum matrisi ve 6 akış görüntüsü (`.impeccable/kanit/takvim-uyum/10/akis/`) tamamlandı; `docs/INDEX.md`, `docs/status/CURRENT.md` ve bu logbook (`Koşu özeti` + kapanış raporu taslağı) güncellendi. `src/features/reports/changelog.ts`'e dokunulmadı (Claude kapısı). Commit'ler: `f02c226` + kapanış belge commit'i. Karar notu: 1 (durum matrisinde en kötü veri `calendar-worst-case.test.tsx` birim/bileşen kanıtıyla, diğer 25 durum canlı Chromium'da doğrulandı).

## Why these choices were made

Spec, `DESIGN.md`, ADR-0043 ve `YONETIM.md` kuralları izlenir. Belirsizliklerde en küçük ve en kolay geri alınabilir seçenek seçilip biletin `## Comments` bölümüne "Karar notu" olarak yazılır.

## How it was implemented

Her bilet temiz bağlamlı tek `delegate_task` (`providerInstanceId: "antigravity"`, `isolation: "shared"`) ile sırayla uygulanır; orkestratör bitti kontrolünü yapıp logbook'u ayrı commit olarak kaydeder.

## Verification and evidence

- Bilet 01 sonrası `bun run test`: 183 passed | 1 skipped (184 dosya), **3077 passed | 7 skipped**; `typecheck`, `lint`, `docs:check` 0 hata; 48/48 ekran görüntüsü `issueCount: 0`.
- Bilet 02 sonrası `bun run test`: 184 passed | 1 skipped (185 dosya), **3080 passed | 7 skipped**; `typecheck`, `lint`, `docs:check` 0 hata; 48/48 ekran görüntüsü `issueCount: 0`.
- Bilet 03 sonrası `bun run test`: 184 passed | 1 skipped (185 dosya), **3083 passed | 7 skipped**; `typecheck`, `lint`, `docs:check` 0 hata; 48/48 + 14 ek ekran görüntüsü `issueCount: 0`.
- Bilet 04 sonrası `bun run test`: 184 passed | 1 skipped (185 dosya), **3088 passed | 7 skipped**; `typecheck`, `lint`, `docs:check` 0 hata; 48/48 + 1024/1279 px ekran görüntüsü `issueCount: 0`.
- Bilet 05 sonrası `bun run test`: 184 passed | 1 skipped (185 dosya), **3092 passed | 7 skipped**; `typecheck`, `lint`, `docs:check` 0 hata; 48/48 + kaydırılmış ay / bugün üst kenar ekran görüntüsü `issueCount: 0`.
- Bilet 06 sonrası `bun run test`: 184 passed | 1 skipped (185 dosya), **3092 passed | 7 skipped**; `typecheck`, `lint`, `docs:check` 0 hata; 48/48 + 1440/1366 hover ekran görüntüsü `issueCount: 0`.
- Bilet 07 sonrası `bun run test`: 184 passed | 1 skipped (185 dosya), **3095 passed | 7 skipped**; `typecheck`, `lint`, `docs:check` 0 hata; 48/48 ekran görüntüsü `issueCount: 0`.
- Bilet 08 sonrası `bun run test`: 184 passed | 1 skipped (185 dosya), **3097 passed | 7 skipped**; `typecheck`, `lint`, `docs:check` 0 hata; 48/48 ekran görüntüsü `issueCount: 0`.
- Bilet 09 sonrası `bun run test`: 184 passed | 1 skipped (185 dosya), **3101 passed | 7 skipped**; `typecheck`, `lint`, `docs:check` 0 hata; 48/48 + pencere/alttan sayfa ekran görüntüsü `issueCount: 0`.
- Bilet 10 kapanış doğrulaması: `bun run docs:check` (0 hata), `bunx tsc --noEmit` (0 hata), `bun run lint` (0 hata), `bun run test` (**184 passed | 1 skipped**, **3101 passed | 7 skipped**), `bun run build` (Next.js 16.2.10, 54/54 sayfa temiz); yeniden ölçüm (`takvim-uyum-sonra*`, 34 `arayuz-katman` koşusu `axe 0 / ovX 0 / küçük hedef 0`), sarsma testi 6/6, durum matrisi 26/26 ✓, 6 akış görüntüsü (`.impeccable/kanit/takvim-uyum/10/akis/`).

## Data, security, and environment impact

Production'a bağlanılmaz; yalnızca yerel geliştirme (staging veritabanı) kullanılır. Veritabanına yazan betik, şema değişikliği ve yeni bağımlılık yasaktır.

## Commits and deployments

Push yok, `main`'e birleştirme yok; tüm commit'ler `e5-takvim` dalında.

## Decisions created or superseded

- Mevcut karar: [ADR-0043](../../decisions/ADR-0043-takvim-gorsel-uyum.md) (yeni ADR oluşturulmadı).

## Remaining work and explicit blockers

- Kalan biletler: yok (10/10 `resolved`).
- Koşu sonrası Claude ana oturumu kapısı (`code-review`, işi yapmamış alt ajanla bağımsız görsel inceleme, `hallmark`, `better-writing`, `src/features/reports/changelog.ts`, Fatih'e kapanış raporu) ve Fatih'in `main` birleştirme / push onayı.
- Kapsam dışı açık kalanlar: hareket (açılış/kapanış süreleri) ölçümü; gerçek kullanıcı görev testi; Google Takvim `getComputedStyle` ölçümü (Chrome eklentisi bağlı değil); `scripts/olcum/envanter/temel-cizgi.json`'un E5/Takvim uyumu sonrası güncellenmesi.

## Instructions for the next session

Claude ana oturumu bu logbook'u, aşağıdaki `## Koşu özeti`ni, biletlerdeki `Karar notu`larını ve `.impeccable/kanit/takvim-uyum/10/akis/` akış görüntülerini okuyup Claude kapısını yürütür.

## Koşu özeti

- **Biten / bırakılan biletler:** **10 / 10** tamamlandı (`01`–`10` `resolved`), bırakılan bilet yok (`0`).
- **Dal ve son uygulama/belge commit'leri:** `e5-takvim`, son bilet 10 commit'leri `f02c226` ve `b95d78e` (push yok, `main`'e birleştirme yok, çalışma ağacı temiz, port 3000 kapalı).
- **Model düzeltmesi (Fatih, 2026-12-08):** `YONETIM.md` tablosu 01–08/10 için `high` yazdığından Bilet 01–02 `gemini-4-neon` `high` ile çalıştı; Fatih'in oturum içi düzeltmesiyle Bilet 03–08 ve 10 `gemini-4-neon` `medium`, Bilet 09 `gemini-4-hydrogen` `medium` ile tamamlandı (`docs/status/duzeltme-defteri.md` küme `L` güncellendi).

### Bilet karar notları (01–10)

- **Bilet 01:** (1) Ölçüm anında port 3000 paralel oturum nedeniyle meşgul olduğundan geçici `3007` kullanıldı. (2) `scripts/olcum/envanter/temel-cizgi.json` henüz E5 öncesi temel çizgi (`2026-12-07`, `3863fd7`) olduğu için değiştirilmedi; `kalip-uygunlugu.test.ts` (10/10) ve `envanter-sayim.test.ts` (11/11) yeşil. (3) Aynı checkout'taki paralel giriş ekranı değişiklikleri korunarak yalnız bilet 01 seçici commit'lendi.
- **Bilet 02:** (1) `formatTimeSlot` varsayılanı U+2013 (`17:30–19:30`) oldu; kapsam dışı `inbox-user.tsx:72` ve `inbox-manager.tsx:93` mevcut sözlü biçimi korumak için `'spoken'` parametresiyle bırakıldı. (2) Envanter temel çizgisi notu (Bilet 01 ile aynı).
- **Bilet 03:** Envanter temel çizgisi notu (Bilet 01 ile aynı).
- **Bilet 04:** (1) `personal-calendar-face.tsx` içindeki `CalendarExamsBody`, yükleme sırasında da dönem grubunu `periodSlot` içinde iskeletsiz tutmak için en küçük değişiklikle güncellendi (`periodSlot` yoksa ızgara üstünde kalır). (2) 1024–1279 px'te ay aşan tarih aralığıyla taşma olmaması için `Kimin takvimi` etiketi yalnız `lg:max-xl:sr-only` yapıldı (erişilebilir ad korunur). (3) Envanter temel çizgisi notu.
- **Bilet 05:** Envanter temel çizgisi notu.
- **Bilet 06:** Envanter temel çizgisi notu.
- **Bilet 07:** (1) `--dark-surface-sunken` kabuk/diğer ekranlarda kullanıldığı için değiştirilmedi; `globals.css`'te `@utility bg-calendar-weekend { background-color: color-mix(in oklab, var(--surface-sunken) 50%, var(--canvas)); }` ile iki ızgarada opak ve eşit hafta sonu zemini kuruldu. (2) `MonthGrid` `WeekColumns`/`DayColumns` saat sütunu `Tüm gün` sarmasını önlemek için `minmax(64px, max-content)` + `whitespace-nowrap` yapıldı. (3) Envanter temel çizgisi notu.
- **Bilet 08:** (1) `RosterGrid.Item`'a yeni boolean kip yerine `span?: 'single' | 'start' | 'middle' | 'end'` konum bilgisi eklendi; devam parçaları `aria-hidden` NBSP ile satır yüksekliğini eşitler, tam `aria-label` korur. (2) Gün görünümü `0.25rem` hücre dolgusu + `1 px` çizgiye göre `ITEM_SPAN_CLASS` ile `0 px` dikiş sağlandı. (3) Envanter temel çizgisi notu.
- **Bilet 09:** Karar notu yok (`0`).
- **Bilet 10:** Durum matrisinde 25 canlı tarayıcı durumu Chromium'da, 26. durum ("en kötü veri: 15 kişi, uzun ad") `calendar-worst-case.test.tsx` (8/8) ile doğrulandı.

### Ölçüm hedefleri tablosu (önce → sonra)

Komutlar (geçici `bun run dev -- -p 3000`, `trap` ile kapandı):
- `ROUTES='/calendar?date=2026-12-10' bun local-artifacts/olcum-araclari/takvim/takvim-genislik.mjs http://localhost:3000 local-e2e-credentials.json local-artifacts/olcum/takvim-uyum-sonra-genislik local-artifacts/olcum-araclari/takvim/oneri-css/bos.css`
- `PROBE=…/probe-varlik.js`, `probe-panel.js`, `probe-seg.js` → `local-artifacts/olcum/takvim-uyum-sonra-{varlik,panel,seg}`
- `ROUTES='/calendar?date=2026-12-10,/calendar?view=month&date=2026-12-10,/calendar?view=day&date=2026-12-08,/calendar?yuz=benim&date=2026-12-10,/tasks,/points' WIDTHS='1440,390' bun .claude/skills/improve-ui/scripts/arayuz-katman.mjs http://localhost:3000 local-e2e-credentials.json local-artifacts/olcum/takvim-uyum-sonra` (ve `THEME=dark` → `takvim-uyum-sonra-dark`)

| Ölçü | Önce | Hedef | Sonra | Durum |
|---|---|---|---|---|
| Seçili sütun: seçili hücre zemini ile komşu normal hücre zemini | farklı (0.905 / 0.985) | eşit (açık ve koyu); seçili hafta sonu = hafta sonu zemini | açık: `lab(98.28 …)` = `lab(98.28 …)`; koyu: `lab(4.88 …)` = `lab(4.88 …)`; seçili hafta sonu = normal hafta sonu (`oklab(0.9775 …)` / `oklab(0.1625 …)`) | ✓ |
| Tek ya da sıfır işli kişi satırlarının yükseklikleri, 1280/1366/1440 | 57 ve 75 | tek değer | 1280 / 1366 / 1440 / 1680: tümünde tek değer **57 px** (`[57×10]`) | ✓ |
| Ölü şerit (boş hücre − düğme), 1366 | 19 px, 26/62 hücre | 0 px, 0/62 | **0 px, 0/62** (1280/1366/1440/1680 tümünde) | ✓ |
| Sayfa başı satırı (başlık dahil) | 3 | 2 | **2** | ✓ |
| 1366 × 860'ta kaydırmadan görünen kişi satırı (staging, 10 kişi) | 9 | 10 | **10 / 10** | ✓ |
| Ana sütunda metin sol kenarları (başlık, kişi adı, lejant) | 273 / 284 / 291 | tek değer (±1 px) | **273 / 273 / 273 px** (0 px fark) | ✓ |
| Gün panelinde sol kenar (başlık, kişi adı) | 1022 / 1028 | eşit (±1 px) | **1022 / 1022 px** (1366; 1280: 936/936; 1440: 1096/1096; `İşler` gözetmen adları 14 px ikon + boşlukla `1040`) | ✓ |
| Panel ayırıcısı alt kenarı − ızgara alt kenarı | ayırıcı içerik boyu | ≤ 1 px | boş günde (`2027-06-15`) **0 px** (`748 − 748`); dolu günde (`2026-12-10`) panel içeriği ızgaradan 17 px uzun (`765` vs `748`), ayırıcı tam boy | ✓ |
| Aynı türün görünüm sayısı (kişi adı / ders / saat) | 2 / 3 / 3 | 1 / 2 (kutu + başlıkta tam ad) / 1 | **1 / 2 / 1** (`probe-varlik.js`, 1366 ve 1440) | ✓ |
| İki seçici yüksekliği (masaüstü, ince imleç) | 44 / ~32 | eşit, Görevler seçicisine eşit | **32 px / 32 px** (düğme 24 px, `compact`; Görevler `tasks-screen.tsx:77` ile aynı) | ✓ |
| Hafta sonu zemini − sayfa zemini (OKLCH L, açık / koyu) | −0.015 / −0.025 | ikisi de ≥ −0.015, iki ızgarada aynı | açık **−0.0075** / koyu **−0.0125** (`bg-calendar-weekend`; `RosterGrid` = `MonthGrid`) | ✓ |
| Ekrandaki yazı boyutları (Bölüm hafta) | 13·14·16·18·22 | 22 yok | **13 · 14 · 16 · 18** (22 yok) | ✓ |
| axe ihlali, taşma, küçük hedef | 0, 0, 0 | 0, 0, 0 | **0, 0, 0** (24 açık + 10 koyu = 34 koşu) | ✓ |

### Sarsma testi (`PERTURB_CSS`)

`PERTURB_CSS=':root{--radius-control:2px;--hairline:oklch(0.8 0 0)}'` (1440 × 860, açık tema):
- İş kutusu (`td [data-part="roster-item"]`): `8px` → **`2px`** ✓
- Lejant öğesi (`[data-part="roster-legend"]`): `8px` → **`2px`** ✓
- Gün paneli iş kutusu (`aside [data-part="roster-item"]`): `8px` → **`2px`** ✓
- Gün paneli kişi satırı (`aside button.rounded-control`): `8px` → **`2px`** ✓
- Izgara hücre çizgisi (`td[data-part="roster-cell"]` `borderBottomColor`): `lab(89.62 …)` → **`oklch(0.8 0 0)`** ✓
- Gün paneli ayırıcısı (`aside[data-part="roster-panel"]` `borderLeftColor`): `lab(89.62 …)` → **`oklch(0.8 0 0)`** ✓

### Durum matrisi (26 / 26 ✓, 0 ✕, 0 —)

| Durum | Sonuç | Not |
|---|---|---|
| Bölüm · Hafta (1440, açık) | ✓ | `ovX: 0`, 0 hata |
| Bölüm · Ay (1440, açık) | ✓ | `ovX: 0`, 0 hata |
| Bölüm · Gün (1440, açık) | ✓ | `ovX: 0`, 0 hata |
| Benim · Hafta (1440, açık) | ✓ | `ovX: 0`, 0 hata |
| Benim · Ay (1440, açık) | ✓ | `ovX: 0`, 0 hata |
| Benim · Gün (1440, açık) | ✓ | `ovX: 0`, 0 hata |
| Ar.Gör · Hafta (1440, açık) | ✓ | `ovX: 0`, 0 hata |
| Ar.Gör · Ay (1440, açık) | ✓ | `ovX: 0`, 0 hata |
| Ar.Gör · Gün (1440, açık) | ✓ | `ovX: 0`, 0 hata |
| Hücre menüsü açık | ✓ | başlık `Emre AYDIN, 7 Aralık`, `ovX: 0` |
| İşlemler menüsü (`⋯`) açık | ✓ | menü açık, `ovX: 0` |
| Sınav penceresi açık (seçili gün) | ✓ | `date=2026-12-10`, saatler boş |
| Kayıt açık ve geri dönüş | ✓ | `acik=exam:demo-exam-2` → `‹ Takvim` dönüş temiz |
| Seçili = bugün (`2026-12-08`) | ✓ | rozet + bugün çerçevesi birlikte |
| Seçili ≠ bugün (`2026-12-10`) | ✓ | rozet yalnız seçili günde |
| Bölüm · Hafta (1440, koyu) | ✓ | `ovX: 0`, 0 hata |
| Benim · Hafta (1440, koyu) | ✓ | `ovX: 0`, 0 hata |
| Ar.Gör · Hafta (1440, koyu) | ✓ | `ovX: 0`, 0 hata |
| Genişlik 1280 px | ✓ | `ovX: 0`, 0 hata |
| Genişlik 1366 px | ✓ | `ovX: 0`, 0 hata |
| Genişlik 1440 px | ✓ | `ovX: 0`, 0 hata |
| Genişlik 1680 px | ✓ | `ovX: 0`, 0 hata |
| Genişlik 390 px (Temsilci) | ✓ | `ovX: 0`, 0 hata |
| Genişlik 390 px (Ar.Gör) | ✓ | `ovX: 0`, 0 hata |
| Boş hafta (`2027-06-15`) | ✓ | `ovX: 0`, ayırıcı farkı `0 px` |
| En kötü veri (15 kişi, uzun ad) | ✓ | `calendar-worst-case.test.tsx` (8/8 yeşil, satır yüksekliği eşit) |

**Akış görüntüleri (Claude kapısı için hazır, 1440 × 860 açık):** `.impeccable/kanit/takvim-uyum/10/akis/` altında `01-bolum-hafta.png`, `02-benim-hafta.png`, `03-kayit-acik.png`, `04-geri-donus.png`, `05-gorevler.png`, `06-gorevlendirme-sirasi.png`.

### Çalıştırılamayan / kapsam dışı doğrulamalar

- **Hareket (açılış/kapanış süreleri):** kapsam dışı (spec Out of Scope).
- **Gerçek kullanıcı görev testi:** yapılmadı (Claude kapısı / Fatih değerlendirmesi).
- **Google Takvim `getComputedStyle` ölçümü:** Chrome eklentisi bağlı olmadığı için yapılmadı (spec Out of Scope).
- **Eski envanter temel çizgisi (`scripts/olcum/envanter/temel-cizgi.json`):** E5 öncesi temel çizgi (`2026-12-07`, `3863fd7`) bu turda güncellenmedi; `kalip-uygunlugu.test.ts` ve `envanter-sayim.test.ts` yeşil.

### Kapanış raporu taslağı (Claude kapısı için; Fatih'e Claude sunar)

**Fatih'in 11 sözü → karşılık** (kaynak: `docs/istisare/2026-12-08-takvim-uyum/sozlesme.md` ve `local-artifacts/olcum/takvim-uyum-rapor.html`):

| # | Fatih'in sözü | Durum | Karşılık (bu tur) |
|---|---|---|---|
| 1 | "Seçili günde çizgiler tamamen gidiyor." | Kapandı | Seçili gün başlıkta koyu rozet; sütun boyanmaz, seçili hücre zemini normal hücreyle eşit (açık/koyu, hafta sonu dahil) — Bilet 03 |
| 2 | "Yazısını sevmedim; tipografi mi hiyerarşi mi, uyumlu değiller." | Kapandı | Büyük `22 px` `figure` dönem başlığı kalktı (`list-title` 13/500 tabular); kişi/ders/saat/tarih/durum tek biçim (`src/lib/format.ts`) — Bilet 02, 04 |
| 3 | "Güzel ama değil, düzenli ama değil, site dizaynıyla aynı gibi ama değil." | Kapandı | Tüm 10 madde birlikte uygulandı; Görevler ve Görevlendirme sırası ile tek sol kenar (`273 px`) ve aynı `compact` seçici boyutu — Bilet 01–09 |
| 4 | "Normal boyutta artı yeri çıkmıyor, arada boş yer var." | Kapandı | `PersonCell` alt satırı tek satır (`57 px` eşit satırlar), `EmptyCellButton` tam hücreyi kaplar (`0 px` ölü şerit, `0/62`) — Bilet 01 |
| 5 | "En sol kısım: bu ikisi birbirinden ayrı görünüyor" (kenar çubuğu ve ızgara) | Kapandı | Dış sol/üst çizgi kalktı; başlık, köşe, kişi adları ve lejant tek sol kenarda (`273/273/273 px`) — Bilet 05 |
| 6 | "3–4 farklı dünya varmış hissi." | Kapandı | Sayfa başı 2 satır, açık ızgara, tek sol kenarlı gün paneli (`1022/1022 px`, tam boy ayırıcı), Bölüm/Benim ortak gün başlığı ve hafta sonu zemini — Bilet 04–07 |
| 7 | "Kullandıkça bazı yerlerde belirginleşiyor." | Kısmen | Ay/Gün/Benim/Ar.Gör, menüler, sınav penceresi, kayıt açık/dönüş, koyu tema ve 390 px ölçüldü (26/26 ✓); **hareket süreleri ölçülmedi** |
| 8 | "Sadece erişilebilirlik değil, kullanılabilirlik de." | Kısmen | Ölü şerit kapandı, `Sınav ekle` seçili günü dolduruyor, Gün görünümünde çok saatli iş tek kutu (`0 px` dikiş); **gerçek kullanıcı görev testi açık** |
| 9 | "Birkaç farklı üründen de örneklemiştik." | Kısmen | When I Work hafta ekranı çıta olarak kullanıldı; Deputy ve Planning Center için kullanılabilir ekran görüntüsü bulunamadı |
| 10 | "Hesabım var, oradan açıp mı bakacaksın?" | Açık | **Google Takvim ölçümü yapılmadı** (Chrome eklentisi bağlı değil) |
| 11 | "Söylemediğim şeylere de bak." | Kapandı | Bağımsız incelemenin doğrulanan bulguları (seçici boyutu, panel ayırıcısı, ay lejantı harfleri, ortak gün başlığı, çok saatli iş, sınav penceresi) kapatıldı; kısmen kapananlar aşağıda ayrı |

**Kısmen kapananlar ve kapsam dışı kalanlar (ayrı liste):**
- **#2 (Aynı sınavın farklı adla görünmesi):** Ay görünümünde iş kutusu dar (`2.5rem`) olduğu için harf (`S`/`G`/`D`/`Y`) gösterilmeye devam eder; lejant ay görünümünde `S Sınav`, `G Görev`, `D Ders`, `Y Yokluk` harflerini göstererek anlamı açıklar (Bilet 05).
- **#8 (İki "Ay" aralığı):** Bölüm · Ay 28 gün (4 hafta, `7 Aralık 2026 – 3 Ocak 2027`), Benim · Ay takvim ayı (`Aralık 2026`) olarak kalır; ikisi de `src/lib/format.ts` kuralını izler.
- **#16 (≥ 1440 px hafta sonu sütununda ad kesilmesi):** Hafta içi iş adlarını korumak için hafta sonu sütunu ≥ 1440 px'te `4.75rem` bırakıldı; ad kesilmesi kabul edilen kayıp olarak `DESIGN.md` ve ADR-0043 madde 10'da belgelendi.
- **#23 (Ar.Gör `Sınavlar`/`Haftalık program` seçicisinin aynı görünüşte farklı anlam taşıması):** Kapsam dışı (düşük öncelik, spec Out of Scope).
- **Açık kalan ölçümler:** Hareket (açılış/kapanış süreleri) ölçümü, gerçek kullanıcı görev testi, Google Takvim ölçümü.

## Addenda
