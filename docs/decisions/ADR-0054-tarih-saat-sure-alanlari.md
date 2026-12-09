# ADR-0054 — Tarih, saat ve süre alanları

**Status:** Accepted

**Date:** 2026-12-10

## Context

Portalda tarih ve saat girdileri tarayıcının yerel `<input type="date">` ve `<input type="time">` denetimlerine bırakılmıştı; her tarayıcıda farklı görünüyor, alanın yalnız simgesine basınca açılıyor ve görev penceresinde süre seçimiyle aynı görsel dili taşımıyordu. Görev penceresi prototipi (`prototip/gorev-penceresi`, 12 tur; sözleşme §17, §20, §24, §34) bu üç alanı tek çerçeve ve klavye davranışıyla doğruladı. Ortak tasarım sistemi parçalarına geçerken iki erişilebilirlik hatası da (Tab'ın `blur` anında Radix Dialog odak tuzağında kaba düşmesi ve çerçevede odak halkası olmaması) baştan çözülür.

## Decision

1. **Üç ortak form alanı parçası (`DateField`, `TimeField`, `DurationField`) `src/components/design-system/` altında yaşar ve `Field` + `fieldControl` çerçevesini kullanır.** Neden: tarayıcının kendi `type="date"` / `type="time"` seçicisi Fatih tarafından "çirkin" denilerek reddedildi ve alanın her yerine basınca açılan, portal tasarımına uyan ortak seçiciler istendi (sözleşme §17 madde 8).
2. **`DateField` `@ui-sdk/react/date-picker` üzerine kurulur (`locale="tr-TR"`, `weekStartsOn={1}`, `presentation="auto"`), çerçevenin her yerine basınca ve `ArrowDown` ile açılır.** Neden: takvim açılırı ve Türkçe biçimlendirme tek kütüphanede hazır; telefonda alttan sayfa (`presentation="auto"`) desteği verir ve alanın yalnız simgesine değil her yerine tıklama kuralını karşılar (sözleşme §17 madde 8, §20 madde 4).
3. **`TimeField` 15 dakikalık 96 dilimlik liste (`TIME_SLOTS`) ile yazarak girişi (`inputMode="numeric"`, "0830" → `08:30`, "8" → `08:00`) birleştirir; varsayılan etiketi "Başlangıç saati"dir.** Neden: temsilci hem listeden seçebilmeli hem listede olmayan dakikayı (ör. 50) doğrudan yazabilmelidir; süre ayrı alan olarak kalır (sözleşme §20 madde 5).
4. **`DurationField` seçenek listesini dışarıdan alır (`options`; görevde `TASK_DURATION_OPTIONS` Yok · 0,5 · 1 · 2 · 3 · 5 · 7 · 10 saat, sınavda `EXAM_DURATION_OPTIONS` 0,5–3 saat) ve Türkçe ondalık (`1,5` → `1.5`) yazımını destekler.** Neden: görev ve sınav süre listeleri farklıdır ("bazı sınavlar 0,5 saat", sözleşme §17 madde 2, §24); seçenekleri dışarıdan almak boolean/mod prop çoğalmasını önler ve tek parçada iki kullanımı taşır.
5. **Klavye ve dokunma erişilebilirliği baştan yerleşiktir: `blur` yazımı odak yerine oturduktan sonraya ertelenir (`setTimeout(..., 0)`), çerçeve içteki kutunun klavye odağında portal odak halkasını taşır (`has-[input:focus-visible]:outline-2 …outline-ring`), telefonda yazı 16 px'tir (`any-pointer-coarse:text-base`).** Neden: prototip ölçümünde `blur` anındaki senkron durum güncellemesi Radix Dialog odak tuzağında odağı kaba atıyor ve Süre/Kişi/Not/Görev oluştur duraklarını ulaşılmaz kılıyordu; iç kutu `outline-none` olduğu için çerçevede odak göstergesi kayboluyordu (sözleşme §34 madde 1–2).

## Etki

Etki taraması ([ADR-0032](ADR-0032-etki-taramasi.md)).

| Dokunduğu | Ne |
|---|---|
| Ekran tipleri | Pencere (masaüstü ve telefon): görev penceresi ve bu alanları kullanan formlar |
| Kalıplar | `gorev-penceresi`, `pencere` (`Field` içi tarih/saat/süre parçaları) |
| Ortak parçalar | `DateField` (`date-field.tsx`), `TimeField` (`time-field.tsx`), `DurationField` (`duration-field.tsx`), `design-system/index.ts` |
| Değişen kararlar | yok |
| DESIGN.md | "Kalıp kataloğu" kayıt gövdesi / `Field` satırı (`DateField`, `TimeField`, `DurationField`, ADR-0054) |

## Alternatives considered

- **Tarayıcının yerel `<input type="date">` ve `<input type="time">` denetimlerini bırakmak:** Fatih tarafından reddedildi ("çirkin", sözleşme §17 madde 8); tarayıcıya göre tutarsız görünür ve alanın tamamına tıklayınca açılmaz.
- **Süre için yalnızca düz `<Select>` kullanmak (yazmaya kapalı):** sınavlarda listede olmayan ara süreler (ör. 0,5 saat veya özel süre) yazılamadığı için reddedildi (sözleşme §24).
- **Görev ve sınav süreleri için iki ayrı bileşen (`TaskDurationField` ve `ExamDurationField`) yazmak:** aynı giriş, açılır liste, ayrıştırma ve odak mantığını kopyalar; `options` prop'u ile tek `DurationField` bileşeni yeterli.
- **Sınav saati için başlangıç + bitiş iki ayrı saat alanı kullanmak:** görev penceresiyle tutarsız; Başlangıç saati + Süre ile bitiş `computeEndTime` tarafından hesaplanır (sözleşme §24 madde 5).

## Consequences

- Görev penceresi ve diğer formlar tek tutarlı tarih/saat/süre deneyimi ve testli klavye akışı kazanır.
- Üç parça ortak `Field` ve `fieldControl` sözleşmesine uyduğu için hata, etiket ve koyu tema otomatik eşlenir.
- `TimeField` ve `DurationField` `Popover` + metin kutusu birleşimi kullandığından zamanlayıcı iptali (unmount ve seçim tıklaması) parça içinde korunmalıdır.

## Migration impact

Yeni ortak parçalar geriye dönük uyumlu olarak eklenir; mevcut ekranların (`TaskCompose`, `exam-form.tsx`) bu parçalara geçişi sonraki bilette (bilet 04) yapılır.

## Evidence

- Prototip kararları: `docs/istisare/2026-12-09-amac-ve-yol/sozlesme.md` (§17, §20, §24, §34).
- Birim ve odak tuzağı testleri: `src/components/design-system/date-field.test.tsx`, `src/components/design-system/time-field.test.tsx`, `src/components/design-system/duration-field.test.tsx`.
