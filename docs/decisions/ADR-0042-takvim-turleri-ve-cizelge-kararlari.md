# ADR-0042 — Takvim iş türü renkleri, tek taraflı kenar çizgisi yasağı ve kişi × gün çizelgesi

**Status:** Accepted; Değişti: madde 2, 5 ve 8, ADR-0043 (durum sözcüğü gün panelinde ve kayıtta ikonun yanında; hafta sonu ≥ 1440 px'te de 4.75rem; Benim yüzü gün başlığı ve hafta sonu zemini RosterGrid kuralıyla; seçili gün sütunu boyanmaz, başlıkta rozet)

**Date:** 2026-12-08

## Context

Takvimde sınav, görev ve ders blokları nötr yüzey basamaklarıyla (`surface-hover`, `surface-sunken`, `surface`) çizildiği için sınav ve ders bloğu zemini neredeyse aynı görünüyordu (ΔE 1.2, ~1.12:1). Ar.Gör'ün kendi sınavı `tone: 'own'` ile bölüm vurgusunu (`dept-soft`/`dept-ink`) ödünç alıyordu; bu hem tür ayrımını kapatıyor hem de bölüm vurgusunun tek görevini bozuyordu. Durum (kabul etti, yanıt bekliyor, reddetti) blokta görünmüyordu. Ayrıca yuvarlak kutuda tek taraflı kenar çizgisi (sol şerit) `impeccable` craft-floor yasağına takılıyordu.

## Decision

1. **İş türü token'ları.** Takvimde dört iş türü kendi zemin/yazı token çiftini taşır; hue'lar durum renklerinden ve bölüm vurgusundan en az 15° uzaktır ve bütün çiftler açık/koyu temada sRGB içinde ≥ 4.5:1 kontrasttadır:
   - **Sınav** (`kind-exam-bg` / `kind-exam-ink`): mor (hue 295).
   - **Görev** (`kind-task-bg` / `kind-task-ink`): zeytin (hue 115).
   - **Ders** (`kind-lesson-bg` / `kind-lesson-ink`): nötr (hue 195/200).
   - **Yokluk** (`kind-absence-bg` / `kind-absence-ink`): nötr + 135° tarama (5 px token rengi + 5 px yüzey, `bg-kind-absence-hatch`; veri Ş3 ile bağlanır).
2. **Durum adın önünde ikonla.** Kabul etti (`Check`, `status-approved-ink`), yanıt bekliyor (`Clock`, `status-pending-ink`) ve reddetti (`X`, `status-rejected-ink`) lucide ikonlarıyla adın önünde gösterilir; anlam yalnız renge bırakılmaz (erişilebilir ad durumu metinle taşır).
3. **Tek taraflı kenar çizgisi yok.** Takvim olay bloklarında ve kartlarında tek taraflı kenar çizgisi (`border-l` / sol şerit) kullanılmaz.
4. **`tone: 'own'` kalkar.** Ar.Gör'ün kendi sınavı dahil bütün bloklar tür rengini alır. Açık kaydın bloğu `surface-selected` zemin ve odak halkası (`ring-2 ring-ring`) taşır. Bugün işareti `accent-ink` 600 sayı ve 1 px accent hücre kenarı olarak kalır.
5. **Kişi × gün çizelgesi kalıbı (`kisi-gun-cizelgesi`, parça `RosterGrid`).** Var olan `MonthGrid` gün × olay ızgarasıdır; satırları görevlendirme sırasındaki kişiler, sütunları gün/saat olan yapışkan başlıklı ve yapışkan kişi sütunlu matrisi kip eklemeden taşıyamaz (ADR-0033 madde 3). Bu niyet için tasarım sistemine bileşik `RosterGrid` parçası eklenir: hafta (7 gün), ay (28 gün) ve gün (saatler) aralıklarını ve sağ gün paneli yuvasını aynı parça taşır. Hücrede en çok 2 iş + `+{n}` gösterilir; 1280–1439 px'te hafta sonu sütunları daraltılır (yalnız tür rengi ve durum ikonu).
6. **Yönetici varsayılan görünümü (`Bölüm · Hafta`) ve gün paneli.** Yönetici Takvim'i açtığında varsayılan olarak `Bölüm · Hafta` açılır; sayfa başında `Bölüm`/`Benim` yüz seçicisi, görünüm seçici, tek ana düğme `Sınav ekle` ve `⋯` menüsünde `Görev oluştur`, `Program ekle`, `Haftalık program` yer alır. Ar.Gör'de `Bölüm` seçicisi yoktur ve başkasının işi görünmez. ≥ 1280 px'te ızgaranın sağında 320 px gün paneli (`RosterGrid.Panel`) yan yana durur; 1024–1279 px'te kapalı başlar, güne basınca ızgaranın yerine geçer ve `‹ Hafta` ile döner. Panelde `İşler` (sınav bütün hâliyle, gözetmenler ve durum ikonları, reddeden dahil) ve `Görevlendirme sırası` yer alır.
7. **Takvim'in Peek istisnası kalkar.** Takvim'de (ızgarada, gün panelinde ve sınav kaydında) açılan sınav, görev ve kişi kayıtları Takvim'in içinde tam sayfa (`RecordContainer mode="page"`, `‹ Takvim` / `‹ önceki kaydın adı`, ADR-0029 madde 2 ve 3) açılır; geri/Esc kapanınca gün paneli ve seçili gün geri döner. ADR-0029 madde 2 (Takvim satırı) ve madde 9 (Takvim Peek istisnası) bu kararla değişir.
8. **Benim, Kişi ve Ar.Gör yüzleri (`MonthGrid`) ve "Gün gün" liste istisnasının kapanışı.** Ar.Gör'ün ve yöneticinin `Benim` / `Kişi` yüzleri var olan `MonthGrid` ile olay odaklıdır (yeni kip eklenmez, ADR-0033): varsayılan görünüm **Hafta**'dır (`view=week`; görünüm seçici `Gün`, `Hafta`, `Ay`, URL `day`, `week`, `month`, eski `list` → `day`, `agenda` uyumlu). Haftada üstte `Tüm gün` satırı, altında 08–20 saat ızgarası; hafta sonu sütunları (Cmt/Paz) boşsa dar ve soluk zeminlidir (`bg-surface-sunken/50`), olayı varsa tam okunur. Ayda hücrede en çok 3 blok + `+{n} daha` gösterilir. `Gün` görünümünde eski "Gün gün" düz listesi kalkar; yerine tek günlük saat ızgarası (üstte `Tüm gün`, altında 08–20) ve yanında `Bu hafta önümde` listesi (boşsa `Bu gün iş yok`) gelir. Ar.Gör'de tek ana düğme `Görev bildir`'dir; boş saate basınca görev penceresi o günün tarihi dolu açılır. Yönetici `Benim` yüzünde yalnız kendi gözetmenlik/görev/derslerini görür ("Kimin takvimi" yalnız `Kişi` yüzünde durur). ADR-0031 madde 6 ve DESIGN.md "Kalıp kataloğu"ndaki "Gün gün görünümü liste" adlı istisnası bu kararla kapanır.
9. **Telefonda Takvim, yönetici sekme çubuğu ve "Telefonda Takvim kartı" istisnasının kapanışı.** Yöneticinin telefon alt sekme çubuğu `Gelen · Onaylar · Takvim · Görevler · Diğer` olur (`Sıra` "Diğer" menüsüne iner; Ar.Gör sekmeleri değişmez). `< 1024 px` ve telefonda Bölüm yüzünde ızgara çizilmez: üstte 7 günlük gün şeridi (`RosterGrid.DayStrip`, hafta ileri/geri + `Bugün`, ≥ 44×44 px dokunma hedefi, `overflowX === 0`), altında seçili günün gün paneli (`DepartmentDayPanel`: `İşler` + `Görevlendirme sırası`) yer alır; gün panelinde bir kişiye dokununca hücre ekleme menüsü alttan sayfada (`CellAddMenu` → `DecisionDialog`, `alttan-sayfa`) kişi ve gün dolu açılır, bir işe ya da kişi adına dokununca kayıt Takvim içinde tam sayfa (`RecordContainer mode="page"`) açılır. Ar.Gör ve `Benim`/`Kişi` telefon görünümünde (`MonthGrid`) eski kompakt ay takvimi yerine 7 günlük gün şeridi (hafta ileri/geri + `Bugün`) ve altında seçili günle yarının işleri (`{gün} {ay} {haftanın günü}`, boşsa `Bu gün iş yok`) gösterilir. Telefonda olay kartı (`EventSheet`) kalkar: sınav veya görev satırına dokununca doğrudan Takvim içinde tam sayfa kayıt açılır (ders satırı kayıt açmaz, yöneticide `Dersi sil` menüsü korunur). Bu kararla `ADR-0017` madde 4 telefonda değişir ve `DESIGN.md` "Kalıp kataloğu"ndaki "Telefonda Takvim kartı" adlı istisnası kapanır.

## Etki

Etki taraması ([ADR-0032](ADR-0032-etki-taramasi.md)).

| Dokunduğu | Ne |
|---|---|
| Ekran tipleri | Takvim (masaüstü ve telefon, Ar.Gör ve yönetici, açık ve koyu tema) |
| Kalıplar | `olay-karti` (masaüstü: tür rengi ve durum ikonu; telefonda kalkar), yeni `kisi-gun-cizelgesi` (`RosterGrid`, Bölüm yüzü, gün paneli ve `< 1024 px` gün şeridi), `alttan-sayfa` (telefonda hücre ekleme menüsü), `tam-sayfa-kayit` (Takvim kayıtları; `peek` Takvim için kalkar) |
| Ortak parçalar | `MonthGrid` (tür tonları token'dan, durum ikonu, açık kayıt `surface-selected` + odak halkası, `tone: 'own'` kalkar; ay `+{n} daha`, hafta sonu dar sütun, tek günlük saat ızgarası + `Bu hafta önümde`, boş saat tıklaması; telefonda 7 günlük gün şeridi + o gün ve yarının işleri, `EventSheet` kalkar; yeni kip yok), yeni `RosterGrid` (`src/components/design-system/roster-grid.tsx`, `DayStrip` dahil), `RecordContainer mode="page"` (`record-opening.ts`), `nav-config.ts` (yönetici telefon sekmeleri) |
| Değişen kararlar | ADR-0017 madde 4 (telefonda Takvim olay kartı kalkar, dokununca kayıt doğrudan tam sayfa açılır); ADR-0029 madde 2 (Takvim satırı: tam sayfa kayıt) ve madde 9 (Takvim'in Peek ve telefon kartı istisnaları kalkar); ADR-0031 madde 6 ("Gün gün" listesi yerine tek günlük saat ızgarası + `Bu hafta önümde`, varsayılan Hafta) |
| DESIGN.md | Colors (tür token'ları, bölüm vurgusu kapsamı), Kabuk (yönetici telefon sekmeleri), Takvim (Bölüm · Hafta, 320 px gün paneli, `< 1024 px` gün şeridi + gün paneli, Benim/Kişi/Ar.Gör varsayılan Hafta, telefonda 7 günlük gün şeridi + o gün ve yarının işleri, olay kartı telefonda kalkar, ay `+{n} daha`, gün saat ızgarası + `Bu hafta önümde`, blok renkleri, durum ikonu, tek taraflı kenar çizgisi yasağı, açık kayıt ve bugün işareti), Ekran tipleri ve gezinme (Takvim satırı), Kalıp kataloğu (`kisi-gun-cizelgesi` satırı; Peek istisnasından Takvim kalkar, "Gün gün görünümü liste" ve "Telefonda Takvim kartı" adlı istisnaları kapanır) |

## Alternatives considered

- **3 px sol şerit (yan çizgi) ile tür ayrımı:** seçilmedi. `impeccable` craft-floor yuvarlak kutuda tek taraflı kenar çizgisini yasaklar; zemin + yazı tonu farkı (ΔE ≥ 4.5) ve ay çipindeki harf/ikon tek başına yeterli ayrım verir.
- **Görev için yeşil, yokluk için kırmızı kullanmak:** seçilmedi. Yeşil `status-approved-ink` (kabul etti), kırmızı `status-rejected-ink` (reddetti) ve silme ile çakışır ("bir renk, bir anlam").
- **Ar.Gör sınavında `tone: 'own'` korumak:** seçilmedi. Ar.Gör zaten yalnız kendi işlerini görür; bölüm vurgusu türü gizliyordu.

## Consequences

- Takvimde sınav, görev, ders ve yokluk açık ve koyu temada ilk bakışta ayrılır; durum rengi tür rengiyle çakışmaz.
- Her yeni token `DESIGN.md` front matter ve `globals.css` ile `design-tokens.test.ts` tarafından sRGB ve ≥ 4.5:1 kontrast açısından otomatik denetlenir.

## Migration impact

- Belgeler: `DESIGN.md`, `docs/INDEX.md`.
- Kod: `src/app/globals.css`, `src/components/navigation/nav-config.ts`, `src/components/design-system/month-grid.tsx`, `src/components/design-system/roster-grid.tsx`, `src/components/design-system/use-desktop-pointer.ts`, `src/features/calendar/components/calendar-month.tsx`, `src/features/calendar/components/department-calendar-face.tsx`, `src/features/calendar/components/department-day-panel.tsx`, `src/features/calendar/components/calendar-screen.tsx`, `src/test/kalip-manifestosu.ts`, `src/app/parcalar/showcase.tsx`.
- Veri ve şema: yok.

## Evidence

- Spec: `docs/specs/2026-12-08-e5-takvim.md` (Implementation Decisions, Etki, Testing Decisions).
- Renk ölçümleri: `docs/istisare/2026-12-07-e5-takvim/skill-incelemesi.md` ("Renk önerisi" tablosu).
- Biletler ve gece koşusu kanıtı: `.scratch/e5-takvim/issues/01–14`, `docs/logbook/2026/2026-12-08-e5-takvim.md`.
