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

## Data, security, and environment impact

Production'a bağlanılmaz; yalnızca yerel geliştirme (staging veritabanı) kullanılır. Veritabanına yazan betik, şema değişikliği ve yeni bağımlılık yasaktır.

## Commits and deployments

Push yok, `main`'e birleştirme yok; tüm commit'ler `e5-takvim` dalında.

## Decisions created or superseded

- Mevcut karar: [ADR-0043](../../decisions/ADR-0043-takvim-gorsel-uyum.md) (yeni ADR oluşturulmadı).

## Remaining work and explicit blockers

- Kalan biletler: 10.
- Koşu sonrası Claude ana oturumu kapısı (`code-review`, bağımsız görsel inceleme, `hallmark`, `better-writing`, `changelog.ts`, Fatih'e kapanış raporu).

## Instructions for the next session

Koşu sonunda bu logbook'u, "Koşu özeti"ni ve biletlerdeki "Karar notu"larını oku; ardından Claude kapısını çalıştır.

## Addenda
