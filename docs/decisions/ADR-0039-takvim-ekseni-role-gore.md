# ADR-0039 — Takvimin ekseni role göre: temsilcide kişi, Ar.Gör'de iş

**Status:** Accepted

**Date:** 2026-12-08

## Context

Takvimin amacı (Fatih, 2026-12-07): işi dağıtırken kimin ne zaman müsait olduğunu göstermek. Temsilci bugün bir günde kimin boş kaldığını göremiyor: güne basıyor, kartta "Aç" diyor, iş alanları görüp kalanı kafadan çıkarıyor ([E5 sözleşmesi](../istisare/2026-12-07-e5-takvim/sozlesme.md) §16–17). Olay odaklı takvim (Google Takvim) tek kişinin ajandasıdır, boş kişiyi göstermez. Vardiya ürünleri dağıtana kişi × gün görünümü verir (When I Work varsayılanı "Users", Deputy çizelgesi; [çıta](../istisare/2026-12-07-e5-takvim/cita.md)).

## Decision

1. **Temsilci (ve yönetici):** takvim "Bölüm" görünümüyle, kişi odaklı açılır: satırlar kişiler, görevlendirme sırasıyla (1 = en düşük puan); sütunlar günler; boş hücre o gün müsait. Güne basınca o günün işleri ve kişileri sırayla açılır; sınav orada ve kendi kaydında bütün görünür.
2. **Temsilcinin kendi takvimi** "Benim" ile tek dokunuştadır (temsilci de Ar.Gör'dür).
3. **Ar.Gör:** takvim olay odaklı kalır (kendi işleri, gün ve saat). Başkalarının takvimi gösterilmez (ADR-0002 madde 1a).
4. Bugünkü özellikler korunur ve bu görünümlere yerleşir: "Kimin takvimi" seçicisi "Bölüm"ün satırına basmakla aynı işi görür; sınav kaydı, gözetmen ekle/çıkar, sınavı sil, haftalık program, yokluk.

## Etki

Etki taraması ([ADR-0032](ADR-0032-etki-taramasi.md)).

| Dokunduğu | Ne |
|---|---|
| Ekran tipleri | Takvim (yönetici ve Ar.Gör, masaüstü ve telefon) |
| Kalıplar | yeni "kişi × gün çizelgesi" (E5 spec'iyle gelir); `olay-karti`, `peek` (Takvim için) |
| Ortak parçalar | `MonthGrid` (Benim/Ar.Gör yüzünde kalır); yeni kişi × gün ızgarası E5'te |
| Değişen kararlar | yok; Takvim'in açılış, Peek istisnası ve gün gün görünüm kararları E5'in karar kaydıyla değişir |
| DESIGN.md | "Takvim" ve "Ekran tipleri ve gezinme" Takvim satırı E5 uygulamasıyla değişir; bu kayıt yalnız ekseni belirler |

## Alternatives considered

- **Tek, olay odaklı takvim (bugünkü):** boş kişi görünmüyor; temsilcinin asıl sorusunu cevaplamıyor.
- **Her rolde kişi odaklı:** Ar.Gör'de tek kişi var; eksen anlamsız ve başkalarını gösteremez.
- **"Kim boş" yalnız görev penceresinde:** takvime bakarak karar veren temsilcinin alışkanlığını (§17) dışarıda bırakır; E6 aynı bilgiyi pencereye ayrıca taşıyabilir.

## Consequences

- E5 spec'i iki yüzü birlikte kapsar; DESIGN.md kalıp kataloğuna "kişi × gün çizelgesi" satırı girer (ADR-0033).
- Sınav birden çok satıra bölünür; bütünlüğü gün paneli ve sınav kaydı taşır.
- Ay, hafta ve gün görünümlerinin biçimi E5 tasarımında seçilir (impeccable).

## Migration impact

- Kod: `src/features/calendar/` (ekran, ızgara, kart), `src/components/design-system/month-grid.tsx`; veri ve şema yok (`Exam.requiredSupervisors`, görevler, yokluk ve haftalık program mevcut).
- Belgeler: DESIGN.md kalıp kataloğu, gezinme modeli satır 27, ekran listesi E5 satırı.

## Evidence

- İstişare: `docs/istisare/2026-12-07-e5-takvim/kisi-odakli.md` (Fatih: "evet şimdi daha iyi anlaşıldı", 2026-12-08).
- Taslak D (kişi × 4 hafta + gün paneli): `.impeccable/decision/e5/D-karisim.html` (git dışı).
