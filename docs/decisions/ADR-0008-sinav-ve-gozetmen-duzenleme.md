# ADR-0008 — Sınav ve gözetmen yerinde düzenlenir

**Status:** Accepted

**Date:** 2026-12-01

## Context

Sınav kaydı düzenlenemiyordu; tarih değişince temsilci sınavı silip yeniden açıyordu. Bu, kabul edilmiş gözetmenlik görevlerinin sınavla bağını koparıyor ve aynı iş için çift puan riskini doğuruyordu. Gözetmen değiştirmenin yolu yoktu, çıkarmanın tek yolu Görevler'de görevi silmekti.

## Decision

1. (K1, Fatih) Tarihi/saati değişen sınavda kabul etmiş gözetmen kabul ve puanıyla kalır; kişiye bildirim ve e-posta gider.
2. (K2, Fatih) Kabul etmiş gözetmen sınavdan çıkarılınca puanı düşer (görev silme kuralıyla aynı).
3. (K3, Fatih) Bu iş yalnız sınav ve gözetmen düzenlemeyi kapsar; program, görev, kişi ve barem düzenleme ile takvim aboneliği ayrı spec'lerdir.
4. (Ajan) Eşzamanlı düzenleme `Exam.updatedAt` ile korunur; farklıysa 409.
5. (Ajan) Bildirim yalnız tarih, saat ya da sınıf değişince gider; ad/kod/hoca/not düzeltmesinde gitmez.
6. (Ajan) Barem önerisi değişirse otomatik uygulanmaz; temsilciye sorulur ve mevcut puan düzeltme yolu (`correctTaskPoints`) kullanılır.
7. (Ajan) Sınavın bölümü düzenlemede değiştirilemez; `day` sunucuda tarihten türetilir.
8. (Ajan, dış göz denetimi) Sınava ve gözetmenlerine yazan her yol, sınav satırını transaction içinde kilitler; puanı değiştiren silme/güncelleme okuduğu durum ve puanı koşul olarak yazar. Bir kişinin bir sınavda en çok bir aktif gözetmenlik görevi olur.

## Alternatives considered

- Tarih değişince herkesi yeniden "yanıt bekliyor"a çekmek (takvim ürünlerindeki gibi): puanı geri alıp yeniden vermek gerekir; puan oynaması kafa karıştırır. Seçilmedi.
- Çıkarılan kabul etmiş gözetmenin puanını korumak: görevi yapmayan kişi puan alır, sıralama bozulur. Seçilmedi.
- Bütün düzenleme açıklarını tek spec'te kapatmak: inceleme yüzeyi büyür, takvim aboneliği şema değişikliği ister (repo sahibinin onayı). Seçilmedi.

## Consequences

Sil-yeniden-yap ihtiyacı kalkar; gözetmenlik görevleri sınavla tutarlı kalır. Kabul etmiş ama yeni tarihe gelemeyecek kişi temsilciye bildirir; temsilci "Değiştir" ile başkasını atar.

## Migration impact

Şema değişmez. Yeni uçlar: `PATCH /api/exams/[id]`, `POST /api/exams/[id]/barem`, `DELETE` ve `PUT /api/exam-supervisors`.

## Evidence

- Spec: [`docs/superpowers/specs/2026-12-01-sinav-gozetmen-duzenleme-spec.md`](../superpowers/specs/2026-12-01-sinav-gozetmen-duzenleme-spec.md)
- İstişare: [`docs/superpowers/specs/2026-12-01-duzenleme-acigi-istisare.md`](../superpowers/specs/2026-12-01-duzenleme-acigi-istisare.md)

## Ek (2026-12-03) — Sınava bağlı görev ve eski atama

Fatih, sınav üzerinden oluşturulan ve o sınavla ilişkili görevin Takvim’de sınav altında görünmesini onayladı. Sıradan görev, notunda sınav işareti bulunsa da Takvim’de görev olarak kalır. Görev kaydı bulunmayan eski gözetmen atamaları sınav kaydında ve kişi özetinde kabul edilmiş görünür. Terimler [proje sözlüğünde](../../GLOSSARY.md) tanımlıdır.

## Ek (2026-12-03) — Raporlar düzeltmesinin güncelliği

Raporlar, uygulama sırasında hazırladığı düzeltme planındaki sınav veya görev bilgisi yazımdan önce değişirse ilgili satırı atlar. Sınavın silinmesi ve puan sabitken görev baremi veya notunun değişmesi de bu kapsamdadır. Atlama nedeni gösterilir ve plan yenilenir. Takvim, Görevler ve Raporlar sınava bağlı görevleri aynı sınav kilidi altında doğrular.

## Ek (2026-12-03) — Gözetmen uygunluğu ve görev araması

Fatih, Takvim’de karşılığı görünmeyen bir gözetmenlik görevinin de saati çakıştığında seçicide kişiyi meşgul göstermesini ve otomatik atamada elemesini onayladı. Temsilci elle atamada mevcut onay akışını kullanabilir.

Otomatik atama, sınav kaydı ve eski bildirimler **sınava bağlı görev** aramasında tam sınav kimliğini kullanır. Raporlar’ın tarihsel eşleştirmesi kendi kuralını sürdürür. [Onaylanan kapsam ve kabul ölçütleri](../logbook/2026/2026-12-03-mimari-derinlestirme-ikinci-inceleme.md).
