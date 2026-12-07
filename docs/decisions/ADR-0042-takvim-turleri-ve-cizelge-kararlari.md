# ADR-0042 — Takvim iş türü renkleri ve tek taraflı kenar çizgisi yasağı

**Status:** Accepted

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

## Etki

Etki taraması ([ADR-0032](ADR-0032-etki-taramasi.md)).

| Dokunduğu | Ne |
|---|---|
| Ekran tipleri | Takvim (masaüstü ve telefon, Ar.Gör ve yönetici, açık ve koyu tema) |
| Kalıplar | `olay-karti` (tür rengi ve durum ikonu; kişi × gün çizelgesi kalıbı ve istisna kapanışları E5'in ilgili biletlerinde) |
| Ortak parçalar | `MonthGrid` (tür tonları token'dan, durum ikonu, açık kayıt `surface-selected` + odak halkası, `tone: 'own'` kalkar; yeni kip yok) |
| Değişen kararlar | yok (bu kayıt E5 renk ve sol şerit kararlarını ekler; Peek, olay kartı ve görünüm değişiklikleri E5'in ilgili biletlerinde işlenir) |
| DESIGN.md | Colors (tür token'ları, bölüm vurgusu kapsamı), Takvim (blok renkleri, durum ikonu, tek taraflı kenar çizgisi yasağı, açık kayıt ve bugün işareti) |

## Alternatives considered

- **3 px sol şerit (yan çizgi) ile tür ayrımı:** seçilmedi. `impeccable` craft-floor yuvarlak kutuda tek taraflı kenar çizgisini yasaklar; zemin + yazı tonu farkı (ΔE ≥ 4.5) ve ay çipindeki harf/ikon tek başına yeterli ayrım verir.
- **Görev için yeşil, yokluk için kırmızı kullanmak:** seçilmedi. Yeşil `status-approved-ink` (kabul etti), kırmızı `status-rejected-ink` (reddetti) ve silme ile çakışır ("bir renk, bir anlam").
- **Ar.Gör sınavında `tone: 'own'` korumak:** seçilmedi. Ar.Gör zaten yalnız kendi işlerini görür; bölüm vurgusu türü gizliyordu.

## Consequences

- Takvimde sınav, görev, ders ve yokluk açık ve koyu temada ilk bakışta ayrılır; durum rengi tür rengiyle çakışmaz.
- Her yeni token `DESIGN.md` front matter ve `globals.css` ile `design-tokens.test.ts` tarafından sRGB ve ≥ 4.5:1 kontrast açısından otomatik denetlenir.

## Migration impact

- Belgeler: `DESIGN.md`, `docs/INDEX.md`.
- Kod: `src/app/globals.css`, `src/components/design-system/month-grid.tsx`, `src/features/calendar/components/calendar-month.tsx`, `src/app/parcalar/showcase.tsx`.
- Veri ve şema: yok.

## Evidence

- Spec: `docs/specs/2026-12-08-e5-takvim.md` (Implementation Decisions → Renk, hikâye 44–47).
- Renk ölçümleri: `docs/istisare/2026-12-07-e5-takvim/skill-incelemesi.md` ("Renk önerisi" tablosu).
- Bilet ve ölçüm çıktısı: `.scratch/e5-takvim/issues/02-tur-renkleri.md`.
