# ADR-0025 — Eşit pay ilk sürüm: toplam puandan sapma ve "bu dönem"in başı

**Status:** Accepted

**Date:** 2026-12-05

## Context

[ADR-0023](ADR-0023-adalet-gorunurlugu.md) Ar.Gör'e her aktif kişinin eşit paydan sapmasını, bu dönemki görev sayısını ve son görev tarihini açtı. Uygulamaya geçerken üç şey açıktı:
- Sapma hangi puandan okunur? ADR-0023 madde 1 "dönem puanı" diyor. Görevlendirme sırası ise bugün toplam puanla kurulur ve "Taşı" ile taşınan puan da bu toplamın içindedir.
- "Bu dönem" nerede başlar? Dönem tablosu (`AcademicPeriod`) canlıda henüz yok, migration taslakta. Dönem Yönetimi işlemleri (sıfırla, taşı) ise işlem günlüğüne iki biçimde yazılıyor: dönem servisi ve tablo yokken çalışan eski yol.
- Süreye göre düzeltme (ADR-0023 madde 3) yokluk kaydı ister; yokluk kaydı yok (Ş3).

Fatih, E2 anlaşmasını 2026-12-05'te onayladı (K1). Spec: [E2 Görevlendirme sırası](../specs/2026-12-05-e2-gorevlendirme-sirasi.md).

## Decision

1. **Sapma toplam puandan okunur.** Paydan sapma = kişinin toplam puanı − eşit pay. Toplam puan, görevlendirme sırasının kullandığı sayıdır. Böylece sırada önde olanın sapması hiçbir zaman daha yüksek olmaz.
2. **Eşit pay ilk sürümde düz ortalamadır.** Sırada yer alan aktif kişilerin (Ar.Gör ve Temsilci) toplam puanlarının toplamı ÷ bu kişilerin sayısı. Bölüm Başkanı, Dekan ve pasif kişiler sayılmaz. Aktif kişi yoksa eşit pay yoktur. Ekran ve yardım metni hesabı "toplam puan ÷ kişi sayısı" diye açıkça yazar. Süreye göre düzeltme Ş3 ile gelir.
3. **Yuvarlama.** Eşit pay ve sapma bir ondalığa yuvarlanır; tam sayı ondalıksız yazılır ("12", "12,5"). Ekran ve Excel aynı değeri gösterir.
4. **Hesap tek yerde.** Eşit pay, görevlendirme sırasını hesaplayan modülün yanında tek saf fonksiyondur. Ekran ve Excel indirmesi onu çağırır.
5. **"Bu dönem"in başı** iki kaynaktan yeni olanıdır: bölümün açık döneminin başlangıcı ve bölümün son Dönem Yönetimi işleminin (sıfırla ya da taşı) işlem günlüğündeki tarihi. İkisi de yoksa sınır yoktur. Dönem tablosu yoksa hata verilmez. Günlükteki iki biçim de okunur (ikisi de aynı bölüm ön ekini taşır).
6. **Gün bazında karşılaştırma.** Görevin iş tarihi, dönem başının İstanbul saatine göre günüyle karşılaştırılır; o gün dahil. Sıfırlamanın yapıldığı gün tarihli görevler yeni döneme girer.
7. **Yalnız onaylı görevler sayılır; Yurtdışı Telafisi sayılmaz.** Telafi kaydı görev sayısına ve son göreve girmez, puanı toplam puana girmeye devam eder. Telafi yapılmış bir iş değil, yokluğun karşılığıdır.

## Alternatives considered

- **Sapmayı dönem puanından okumak (ADR-0023 madde 1'in harfi).** Taşınan puan sırayı etkilerken sapmayı etkilemezdi; sırada önde olan kişi sapmada daha yüksek görünebilirdi. Sıra ile sapma çelişmesin diye seçilmedi. Fark bu ADR'de açıkça yazılı.
- **"Bu dönem"i yalnız dönem tablosundan almak.** Tablo canlıda yok; görev sayısı hiç sıfırlanmazdı.
- **Onay zamanıyla saymak.** Görevde onay zamanı tutulmuyor (Ş1).
- **Telafiyi görev sayısına katmak.** Yapılmamış bir işi "iş adedi" gibi gösterirdi.

## Consequences

- Sıra ve sapma aynı sayıdan okunur; kullanıcıya çelişki çıkmaz.
- Sıfırlamadan sonra geriye dönük tarihle girilen görev sayıya girmez, puanı ise toplama girer. Bilinen ve kabul edilen sapma; Ş1 (onay zamanı) ile kapanır.
- Eşit pay ilk sürümde uzun yokluğu hesaba katmaz. Yokluktan dönen kişi payın altında görünür; Ş3 ile düzelir.
- Dönem tablosu canlıya geçince kural değişmez: açık dönem ile son işlemden yeni olanı alınır.

## Migration impact

Şema değişmez. `/api/points` yanıtına `fairShare` ve kişi başına `deviation`, `periodTaskCount`, `lastTaskDate` eklenir; Excel indirmesine üç sütun. "Tablo yok" tanıma kuralı dönem işlemi ucundan dönem modülüne taşınır. ADR-0023'ün kararları değişmez.

## Evidence

- Spec: [`docs/specs/2026-12-05-e2-gorevlendirme-sirasi.md`](../specs/2026-12-05-e2-gorevlendirme-sirasi.md) ("Ölçüt kararı (K1)")
- [ADR-0023](ADR-0023-adalet-gorunurlugu.md) · [GLOSSARY.md "Eşit pay"](../../GLOSSARY.md)
- Logbook: `docs/logbook/2026/2026-12-05-e2-gorevlendirme-sirasi.md`
